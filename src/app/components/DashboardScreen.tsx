import { Layout } from "./Layout";
import { Screen } from "../App";
import { Calendar, XCircle, Users, Plus, Scissors, DollarSign, TrendingUp } from "lucide-react";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { useState, useMemo } from "react";
import { useApp } from "../contexts/AppContext";

interface DashboardScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function DashboardScreen({ onNavigate, onLogout }: DashboardScreenProps) {
  const { reservations, clients, services, businessInfo } = useApp();
  const [selectedReservation, setSelectedReservation] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toISOString().split('T')[0];

  // Calculate statistics
  const todayReservations = useMemo(() => 
    reservations.filter(r => r.date === today && r.status === "confirmed"),
    [reservations, today]
  );

  const todayCancellations = useMemo(() => 
    reservations.filter(r => r.date === today && r.status === "cancelled"),
    [reservations, today]
  );

  const activeClients = clients.length;
  const totalServices = services.length;

  // Calculate today's revenue
  const todayRevenue = useMemo(() => 
    todayReservations.reduce((sum, r) => {
      const service = services.find(s => s.id === r.serviceId);
      return sum + (service?.price || 0);
    }, 0),
    [todayReservations, services]
  );

  const stats = [
    {
      title: "Reservas del Día",
      value: todayReservations.length.toString(),
      icon: Calendar,
      color: "bg-[#4A47FF]",
      textColor: "text-[#4A47FF]",
    },
    {
      title: "Cancelaciones",
      value: todayCancellations.length.toString(),
      icon: XCircle,
      color: "bg-[#FF4747]",
      textColor: "text-[#FF4747]",
    },
    {
      title: "Clientes Activos",
      value: activeClients.toString(),
      icon: Users,
      color: "bg-[#4A47FF]",
      textColor: "text-[#4A47FF]",
    },
    {
      title: "Servicios Disponibles",
      value: totalServices.toString(),
      icon: Scissors,
      color: "bg-[#4A47FF]",
      textColor: "text-[#4A47FF]",
    },
  ];

  const handleViewDetails = (reservationId: string) => {
    setSelectedReservation(reservationId);
    setDetailsOpen(true);
  };

  const selectedReservationData = reservations.find(r => r.id === selectedReservation);

  return (
    <Layout currentScreen="dashboard" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-8 flex items-center gap-4">
          <div className="flex-1">
            <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
              Dashboard
            </h1>
            <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
              Bienvenido a {businessInfo.name}
            </p>
          </div>
          {businessInfo.profileImage && (
            <div className="hidden lg:block">
              <img 
                src={businessInfo.profileImage} 
                alt="Logo del negocio"
                className="w-16 h-16 rounded-full object-cover border-2 border-[#4A47FF] shadow-md"
              />
            </div>
          )}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-[#7D7D7D] mb-1" style={{ fontWeight: 400 }}>
                        {stat.title}
                      </p>
                      <p className="font-bold text-3xl" style={{ fontWeight: 700, color: stat.color.replace('bg-', '') }}>
                        {stat.value}
                      </p>
                    </div>
                    <div className={`${stat.color} p-4 rounded-lg`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Revenue Card */}
        <Card className="border-0 shadow-md mb-8 bg-gradient-to-br from-[#4A47FF] to-[#7D7AFF] text-white cursor-pointer hover:shadow-lg transition-shadow" onClick={() => onNavigate("finances")}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <DollarSign className="w-5 h-5" />
                  <p className="text-sm opacity-90" style={{ fontWeight: 400 }}>
                    Ingresos de Hoy
                  </p>
                </div>
                <p className="font-bold text-4xl mb-1" style={{ fontWeight: 700 }}>
                  ${todayRevenue.toFixed(2)}
                </p>
                <div className="flex items-center gap-2 text-sm opacity-90">
                  <TrendingUp className="w-4 h-4" />
                  <span style={{ fontWeight: 400 }}>Ver detalles financieros completos</span>
                </div>
              </div>
              <div className="bg-white bg-opacity-20 p-6 rounded-full">
                <DollarSign className="w-10 h-10" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Services Summary */}
        <Card className="border-0 shadow-md mb-8">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-bold" style={{ fontWeight: 700 }}>
              Servicios Disponibles
            </CardTitle>
            <Button
              onClick={() => onNavigate("services")}
              variant="outline"
              className="border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
              style={{ fontWeight: 500 }}
            >
              Ver Todos
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {services.slice(0, 6).map((service) => (
                <div key={service.id} className="bg-[#F7F7F7] rounded-lg p-3 text-center hover:bg-[#EFEFEF] transition-colors">
                  <p className="font-medium text-[#3A3A3A] text-sm mb-1" style={{ fontWeight: 500 }}>
                    {service.name}
                  </p>
                  <p className="text-xs text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                    ${service.price}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Today's Reservations */}
        <Card className="border-0 shadow-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="font-bold" style={{ fontWeight: 700 }}>
              Reservas de Hoy
            </CardTitle>
            <Button
              onClick={() => onNavigate("create-reservation")}
              className="bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
              style={{ fontWeight: 500 }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Nueva Reserva
            </Button>
          </CardHeader>
          <CardContent>
            {todayReservations.length === 0 ? (
              <div className="text-center py-8 text-[#7D7D7D]">
                <p style={{ fontWeight: 400 }}>No hay reservas para hoy</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayReservations.map((reservation) => (
                  <div
                    key={reservation.id}
                    className="flex flex-col lg:flex-row lg:items-center justify-between p-4 bg-[#F7F7F7] rounded-lg hover:bg-[#EFEFEF] transition-colors"
                  >
                    <div className="flex-1 mb-2 lg:mb-0">
                      <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                        {reservation.clientName}
                      </p>
                      <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                        {reservation.serviceName} • {reservation.collaboratorName}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-[#4A47FF] font-medium" style={{ fontWeight: 500 }}>
                        {reservation.time}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewDetails(reservation.id)}
                        className="border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
                      >
                        Ver Detalles
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Floating Action Button for Mobile */}
        <button
          onClick={() => onNavigate("create-reservation")}
          className="lg:hidden fixed bottom-6 right-6 bg-[#4A47FF] hover:bg-[#3A37EF] text-white p-4 rounded-full shadow-2xl transition-colors z-30"
        >
          <Plus className="w-6 h-6" />
        </button>

        {/* Details Dialog */}
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle style={{ fontWeight: 700 }}>Detalles de la Reserva</DialogTitle>
              <DialogDescription>
                Información completa de la reserva seleccionada.
              </DialogDescription>
            </DialogHeader>
            {selectedReservationData && (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Cliente:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {selectedReservationData.clientName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Servicio:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {selectedReservationData.serviceName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Colaborador:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {selectedReservationData.collaboratorName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Fecha y Hora:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {new Date(selectedReservationData.date).toLocaleDateString('es-ES')} a las {selectedReservationData.time}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Estado:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {selectedReservationData.status === "confirmed" ? "Confirmada" : "Cancelada"}
                  </p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}