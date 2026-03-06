import { useMemo, useRef } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { Download, FileDown } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";

interface ReportsScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function ReportsScreen({ onNavigate, onLogout }: ReportsScreenProps) {
  const { reservations, services, clients, collaborators } = useApp();
  const reportRef = useRef<HTMLDivElement>(null);

  // Calculate weekly data
  const weeklyData = useMemo(() => {
    const days = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
    const counts = new Array(7).fill(0);
    
    reservations.forEach(reservation => {
      if (reservation.status === "confirmed") {
        const date = new Date(reservation.date);
        const dayIndex = (date.getDay() + 6) % 7; // Convert Sunday=0 to Monday=0
        counts[dayIndex]++;
      }
    });

    return days.map((day, index) => ({
      day,
      reservas: counts[index]
    }));
  }, [reservations]);

  // Calculate services distribution
  const servicesData = useMemo(() => {
    const serviceCounts: { [key: string]: number } = {};
    
    reservations.forEach(reservation => {
      if (reservation.status === "confirmed") {
        serviceCounts[reservation.serviceName] = (serviceCounts[reservation.serviceName] || 0) + 1;
      }
    });

    return Object.entries(serviceCounts).map(([name, value]) => ({
      name,
      value
    }));
  }, [reservations]);

  // Calculate cancellations
  const cancellations = useMemo(() => {
    return reservations
      .filter(r => r.status === "cancelled")
      .slice(-10) // Last 10 cancellations
      .map(r => ({
        id: r.id,
        date: new Date(r.date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' }),
        client: r.clientName,
        service: r.serviceName,
        reason: "No especificado"
      }));
  }, [reservations]);

  // Statistics
  const stats = useMemo(() => {
    const totalReservations = reservations.filter(r => r.status === "confirmed").length;
    const totalCancellations = reservations.filter(r => r.status === "cancelled").length;
    const totalRevenue = reservations
      .filter(r => r.status === "confirmed")
      .reduce((sum, r) => {
        const service = services.find(s => s.id === r.serviceId);
        return sum + (service?.price || 0);
      }, 0);

    return {
      totalReservations,
      totalCancellations,
      totalRevenue,
      totalClients: clients.length,
      totalServices: services.length,
      totalCollaborators: collaborators.length
    };
  }, [reservations, services, clients, collaborators]);

  const COLORS = ["#4A47FF", "#7D7AFF", "#9998FF", "#B5B4FF", "#D1D0FF", "#E6E5FF"];

  // Export to PDF
  const exportToPDF = async () => {
    if (!reportRef.current) return;

    try {
      toast.loading("Generando PDF...");
      
      // Dynamically import jsPDF
      const { jsPDF } = await import('jspdf');
      
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4"
      });

      const imgWidth = 190;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 10;

      // Add first page
      pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
      heightLeft -= 277;

      // Add more pages if needed
      while (heightLeft > 0) {
        position = heightLeft - imgHeight + 10;
        pdf.addPage();
        pdf.addImage(imgData, "PNG", 10, position, imgWidth, imgHeight);
        heightLeft -= 277;
      }

      pdf.save(`reporte_${new Date().toISOString().split('T')[0]}.pdf`);
      toast.dismiss();
      toast.success("Reporte PDF descargado correctamente");
    } catch (error) {
      toast.dismiss();
      toast.error("Error al generar el PDF");
      console.error(error);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();

      // Sheet 1: Estadísticas Generales
      const statsData = [
        ["Estadísticas Generales", ""],
        ["Total de Reservas", stats.totalReservations],
        ["Total de Cancelaciones", stats.totalCancellations],
        ["Total de Clientes", stats.totalClients],
        ["Total de Servicios", stats.totalServices],
        ["Total de Colaboradores", stats.totalCollaborators],
        ["Ingresos Totales", `$${stats.totalRevenue.toFixed(2)}`]
      ];
      const statsSheet = XLSX.utils.aoa_to_sheet(statsData);
      XLSX.utils.book_append_sheet(workbook, statsSheet, "Estadísticas");

      // Sheet 2: Reservas por Día
      const weeklyDataFormatted = [
        ["Día", "Reservas"],
        ...weeklyData.map(d => [d.day, d.reservas])
      ];
      const weeklySheet = XLSX.utils.aoa_to_sheet(weeklyDataFormatted);
      XLSX.utils.book_append_sheet(workbook, weeklySheet, "Reservas Semanales");

      // Sheet 3: Servicios Más Solicitados
      const servicesDataFormatted = [
        ["Servicio", "Cantidad"],
        ...servicesData.map(s => [s.name, s.value])
      ];
      const servicesSheet = XLSX.utils.aoa_to_sheet(servicesDataFormatted);
      XLSX.utils.book_append_sheet(workbook, servicesSheet, "Servicios");

      // Sheet 4: Cancelaciones
      const cancellationsFormatted = [
        ["Fecha", "Cliente", "Servicio", "Motivo"],
        ...cancellations.map(c => [c.date, c.client, c.service, c.reason])
      ];
      const cancellationsSheet = XLSX.utils.aoa_to_sheet(cancellationsFormatted);
      XLSX.utils.book_append_sheet(workbook, cancellationsSheet, "Cancelaciones");

      // Sheet 5: Todas las Reservas
      const allReservationsFormatted = [
        ["ID", "Cliente", "Servicio", "Colaborador", "Fecha", "Hora", "Estado"],
        ...reservations.map(r => [
          r.id,
          r.clientName,
          r.serviceName,
          r.collaboratorName,
          r.date,
          r.time,
          r.status === "confirmed" ? "Confirmada" : "Cancelada"
        ])
      ];
      const reservationsSheet = XLSX.utils.aoa_to_sheet(allReservationsFormatted);
      XLSX.utils.book_append_sheet(workbook, reservationsSheet, "Todas las Reservas");

      // Generate and download
      XLSX.writeFile(workbook, `reporte_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success("Reporte Excel descargado correctamente");
    } catch (error) {
      toast.error("Error al generar el Excel");
      console.error(error);
    }
  };

  return (
    <Layout currentScreen="reports" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div>
            <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
              Reportes
            </h1>
            <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
              Analiza el desempeño de tu negocio
            </p>
          </div>

          {/* Export Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={exportToPDF}
              variant="outline"
              className="border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
              style={{ fontWeight: 500 }}
            >
              <FileDown className="w-4 h-4 mr-2" />
              Exportar PDF
            </Button>
            <Button
              onClick={exportToExcel}
              className="bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
              style={{ fontWeight: 500 }}
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar Excel
            </Button>
          </div>
        </div>

        <div ref={reportRef}>
          {/* Statistics Summary */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <p className="text-xs text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                  Total Reservas
                </p>
                <p className="text-2xl font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
                  {stats.totalReservations}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <p className="text-xs text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                  Cancelaciones
                </p>
                <p className="text-2xl font-bold text-[#FF4747]" style={{ fontWeight: 700 }}>
                  {stats.totalCancellations}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <p className="text-xs text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                  Clientes
                </p>
                <p className="text-2xl font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
                  {stats.totalClients}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <p className="text-xs text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                  Servicios
                </p>
                <p className="text-2xl font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
                  {stats.totalServices}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <p className="text-xs text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                  Colaboradores
                </p>
                <p className="text-2xl font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
                  {stats.totalCollaborators}
                </p>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-md">
              <CardContent className="p-4">
                <p className="text-xs text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                  Ingresos
                </p>
                <p className="text-2xl font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
                  ${stats.totalRevenue}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Weekly Reservations Chart */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle style={{ fontWeight: 700 }}>Reservas por Semana</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={weeklyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F7F7F7" />
                    <XAxis dataKey="day" stroke="#7D7D7D" />
                    <YAxis stroke="#7D7D7D" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#fff",
                        border: "1px solid #F7F7F7",
                        borderRadius: "8px",
                      }}
                    />
                    <Bar dataKey="reservas" fill="#4A47FF" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Services Distribution Chart */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle style={{ fontWeight: 700 }}>Servicios Más Solicitados</CardTitle>
              </CardHeader>
              <CardContent>
                {servicesData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={servicesData}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {servicesData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#fff",
                          border: "1px solid #F7F7F7",
                          borderRadius: "8px",
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-[300px] text-[#7D7D7D]">
                    <p style={{ fontWeight: 400 }}>No hay datos de servicios</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Cancellations Table */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle style={{ fontWeight: 700 }}>Cancelaciones Recientes</CardTitle>
            </CardHeader>
            <CardContent>
              {cancellations.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-[#F7F7F7]">
                      <tr>
                        <th className="text-left p-4 text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                          Fecha
                        </th>
                        <th className="text-left p-4 text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                          Cliente
                        </th>
                        <th className="text-left p-4 text-[#3A3A3A] hidden md:table-cell" style={{ fontWeight: 500 }}>
                          Servicio
                        </th>
                        <th className="text-left p-4 text-[#3A3A3A] hidden lg:table-cell" style={{ fontWeight: 500 }}>
                          Motivo
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {cancellations.map((cancellation) => (
                        <tr
                          key={cancellation.id}
                          className="border-t border-[#F7F7F7] hover:bg-[#F7F7F7]/50 transition-colors"
                        >
                          <td className="p-4 text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                            {cancellation.date}
                          </td>
                          <td className="p-4">
                            <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                              {cancellation.client}
                            </p>
                            <p className="text-sm text-[#7D7D7D] md:hidden" style={{ fontWeight: 400 }}>
                              {cancellation.service}
                            </p>
                          </td>
                          <td className="p-4 text-[#7D7D7D] hidden md:table-cell" style={{ fontWeight: 400 }}>
                            {cancellation.service}
                          </td>
                          <td className="p-4 text-[#7D7D7D] hidden lg:table-cell" style={{ fontWeight: 400 }}>
                            {cancellation.reason}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="text-center py-8 text-[#7D7D7D]">
                  <p style={{ fontWeight: 400 }}>No hay cancelaciones recientes</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}