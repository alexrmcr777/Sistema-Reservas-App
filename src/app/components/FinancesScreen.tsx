import { useMemo, useRef } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { DollarSign, TrendingUp, CreditCard, Calendar, Download, FileDown } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";
import html2canvas from "html2canvas";
import * as XLSX from "xlsx";

interface FinancesScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function FinancesScreen({ onNavigate, onLogout }: FinancesScreenProps) {
  const { reservations, services, businessInfo } = useApp();
  const reportRef = useRef<HTMLDivElement>(null);

  // Get today's date
  const today = new Date().toISOString().split('T')[0];

  // Calculate today's revenue
  const todayRevenue = useMemo(() => {
    return reservations
      .filter(r => r.date === today && r.status === "confirmed")
      .reduce((sum, r) => {
        const service = services.find(s => s.id === r.serviceId);
        return sum + (service?.price || 0);
      }, 0);
  }, [reservations, services, today]);

  // Calculate week revenue
  const weekRevenue = useMemo(() => {
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const weekAgoStr = weekAgo.toISOString().split('T')[0];

    return reservations
      .filter(r => r.date >= weekAgoStr && r.status === "confirmed")
      .reduce((sum, r) => {
        const service = services.find(s => s.id === r.serviceId);
        return sum + (service?.price || 0);
      }, 0);
  }, [reservations, services]);

  // Calculate month revenue
  const monthRevenue = useMemo(() => {
    const monthAgo = new Date();
    monthAgo.setDate(monthAgo.getDate() - 30);
    const monthAgoStr = monthAgo.toISOString().split('T')[0];

    return reservations
      .filter(r => r.date >= monthAgoStr && r.status === "confirmed")
      .reduce((sum, r) => {
        const service = services.find(s => s.id === r.serviceId);
        return sum + (service?.price || 0);
      }, 0);
  }, [reservations, services]);

  // Calculate total revenue
  const totalRevenue = useMemo(() => {
    return reservations
      .filter(r => r.status === "confirmed")
      .reduce((sum, r) => {
        const service = services.find(s => s.id === r.serviceId);
        return sum + (service?.price || 0);
      }, 0);
  }, [reservations, services]);

  // Revenue by day (last 7 days)
  const dailyRevenue = useMemo(() => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const dayName = date.toLocaleDateString('es-ES', { weekday: 'short' });
      
      const revenue = reservations
        .filter(r => r.date === dateStr && r.status === "confirmed")
        .reduce((sum, r) => {
          const service = services.find(s => s.id === r.serviceId);
          return sum + (service?.price || 0);
        }, 0);

      days.push({
        day: dayName,
        ingresos: revenue
      });
    }
    return days;
  }, [reservations, services]);

  // Revenue by service
  const revenueByService = useMemo(() => {
    const serviceRevenue: { [key: string]: number } = {};
    
    reservations
      .filter(r => r.status === "confirmed")
      .forEach(reservation => {
        const service = services.find(s => s.id === reservation.serviceId);
        if (service) {
          serviceRevenue[service.name] = (serviceRevenue[service.name] || 0) + service.price;
        }
      });

    return Object.entries(serviceRevenue)
      .map(([name, total]) => ({
        servicio: name,
        ingresos: total
      }))
      .sort((a, b) => b.ingresos - a.ingresos)
      .slice(0, 6);
  }, [reservations, services]);

  // Payment methods (mock data for now)
  const paymentMethods = useMemo(() => {
    const total = reservations.filter(r => r.status === "confirmed").length;
    return [
      { method: "Efectivo", count: Math.floor(total * 0.45), percentage: 45 },
      { method: "Tarjeta", count: Math.floor(total * 0.35), percentage: 35 },
      { method: "Transferencia", count: Math.floor(total * 0.20), percentage: 20 },
    ];
  }, [reservations]);

  // Today's transactions
  const todayTransactions = useMemo(() => {
    return reservations
      .filter(r => r.date === today && r.status === "confirmed")
      .map(r => {
        const service = services.find(s => s.id === r.serviceId);
        return {
          id: r.id,
          time: r.time,
          client: r.clientName,
          service: r.serviceName,
          amount: service?.price || 0
        };
      })
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [reservations, services, today]);

  const stats = [
    {
      title: "Ingresos de Hoy",
      value: `$${todayRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: "bg-[#4A47FF]",
      trend: "+12%"
    },
    {
      title: "Ingresos Semana",
      value: `$${weekRevenue.toFixed(2)}`,
      icon: Calendar,
      color: "bg-[#4A47FF]",
      trend: "+8%"
    },
    {
      title: "Ingresos Mes",
      value: `$${monthRevenue.toFixed(2)}`,
      icon: TrendingUp,
      color: "bg-[#4A47FF]",
      trend: "+15%"
    },
    {
      title: "Total Acumulado",
      value: `$${totalRevenue.toFixed(2)}`,
      icon: CreditCard,
      color: "bg-[#4A47FF]",
      trend: ""
    },
  ];

  // Export to PDF
  const exportToPDF = async () => {
    if (!reportRef.current) return;

    try {
      toast.loading("Generando PDF...");
      
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        logging: false,
        useCORS: true
      });

      const imgData = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = `finanzas_${new Date().toLocaleDateString('es-ES')}.png`;
      link.href = imgData;
      link.click();

      toast.dismiss();
      toast.success("Reporte descargado exitosamente");
    } catch (error) {
      toast.dismiss();
      toast.error("Error al generar el PDF");
      console.error(error);
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    try {
      const worksheetData = [
        ["REPORTE FINANCIERO"],
        ["Fecha:", new Date().toLocaleDateString('es-ES')],
        [""],
        ["RESUMEN GENERAL"],
        ["Concepto", "Monto"],
        ["Ingresos de Hoy", todayRevenue.toFixed(2)],
        ["Ingresos Semana", weekRevenue.toFixed(2)],
        ["Ingresos Mes", monthRevenue.toFixed(2)],
        ["Total Acumulado", totalRevenue.toFixed(2)],
        [""],
        ["INGRESOS POR SERVICIO"],
        ["Servicio", "Total"],
        ...revenueByService.map(item => [item.servicio, item.ingresos.toFixed(2)]),
        [""],
        ["TRANSACCIONES DE HOY"],
        ["Hora", "Cliente", "Servicio", "Monto"],
        ...todayTransactions.map(t => [t.time, t.client, t.service, t.amount.toFixed(2)]),
        [""],
        ["MÉTODOS DE PAGO"],
        ["Método", "Cantidad", "Porcentaje"],
        ...paymentMethods.map(pm => [pm.method, pm.count, `${pm.percentage}%`]),
      ];

      const worksheet = XLSX.utils.aoa_to_sheet(worksheetData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Finanzas");

      XLSX.writeFile(workbook, `finanzas_${new Date().toLocaleDateString('es-ES')}.xlsx`);
      toast.success("Reporte Excel descargado exitosamente");
    } catch (error) {
      toast.error("Error al generar el Excel");
      console.error(error);
    }
  };

  return (
    <Layout currentScreen="finances" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4 flex-1">
            {businessInfo.profileImage && (
              <div className="hidden lg:block">
                <img 
                  src={businessInfo.profileImage} 
                  alt="Logo del negocio"
                  className="w-16 h-16 rounded-full object-cover border-2 border-[#4A47FF] shadow-md"
                />
              </div>
            )}
            <div className="flex-1">
              <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
                Finanzas
              </h1>
              <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                Gestión financiera y análisis de ingresos
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={exportToPDF}
              variant="outline"
              className="border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
              style={{ fontWeight: 500 }}
            >
              <Download className="w-4 h-4 mr-2" />
              Exportar PDF
            </Button>
            <Button
              onClick={exportToExcel}
              className="bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
              style={{ fontWeight: 500 }}
            >
              <FileDown className="w-4 h-4 mr-2" />
              Exportar Excel
            </Button>
          </div>
        </div>

        <div ref={reportRef}>
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`${stat.color} p-4 rounded-lg`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      {stat.trend && (
                        <span className="text-green-600 text-sm font-medium" style={{ fontWeight: 500 }}>
                          {stat.trend}
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                      {stat.title}
                    </p>
                    <p className="font-bold text-2xl text-[#3A3A3A]" style={{ fontWeight: 700 }}>
                      {stat.value}
                    </p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Daily Revenue Chart */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="font-bold" style={{ fontWeight: 700 }}>
                  Ingresos Últimos 7 Días
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={dailyRevenue}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                    <XAxis 
                      dataKey="day" 
                      tick={{ fill: '#7D7D7D', fontSize: 12 }}
                    />
                    <YAxis 
                      tick={{ fill: '#7D7D7D', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white',
                        border: '1px solid #E0E0E0',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="ingresos" 
                      stroke="#4A47FF" 
                      strokeWidth={3}
                      dot={{ fill: '#4A47FF', r: 5 }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Revenue by Service */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="font-bold" style={{ fontWeight: 700 }}>
                  Ingresos por Servicio
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={revenueByService}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E0E0E0" />
                    <XAxis 
                      dataKey="servicio" 
                      tick={{ fill: '#7D7D7D', fontSize: 11 }}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      tick={{ fill: '#7D7D7D', fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'white',
                        border: '1px solid #E0E0E0',
                        borderRadius: '8px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="ingresos" fill="#4A47FF" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Payment Methods and Today's Transactions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            {/* Payment Methods */}
            <Card className="border-0 shadow-md">
              <CardHeader>
                <CardTitle className="font-bold" style={{ fontWeight: 700 }}>
                  Métodos de Pago
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {paymentMethods.map((method, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                          {method.method}
                        </span>
                        <span className="text-sm font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                          {method.count} ({method.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#F7F7F7] rounded-full h-2">
                        <div
                          className="bg-[#4A47FF] h-2 rounded-full transition-all"
                          style={{ width: `${method.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Today's Transactions */}
            <Card className="border-0 shadow-md lg:col-span-2">
              <CardHeader>
                <CardTitle className="font-bold" style={{ fontWeight: 700 }}>
                  Transacciones de Hoy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {todayTransactions.length === 0 ? (
                    <div className="text-center py-8 text-[#7D7D7D]">
                      <p style={{ fontWeight: 400 }}>No hay transacciones para hoy</p>
                    </div>
                  ) : (
                    todayTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between p-3 bg-[#F7F7F7] rounded-lg hover:bg-[#EFEFEF] transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3">
                            <span className="text-[#4A47FF] font-medium text-sm" style={{ fontWeight: 500 }}>
                              {transaction.time}
                            </span>
                            <span className="text-[#3A3A3A] font-medium text-sm" style={{ fontWeight: 500 }}>
                              {transaction.client}
                            </span>
                          </div>
                          <p className="text-xs text-[#7D7D7D] mt-1" style={{ fontWeight: 400 }}>
                            {transaction.service}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
                            ${transaction.amount.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
