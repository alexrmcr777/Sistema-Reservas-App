import { useState, useMemo } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { addDays, format } from "date-fns";
import { es } from "date-fns/locale";
import { useApp } from "../contexts/AppContext";

interface AgendaScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function AgendaScreen({ onNavigate, onLogout }: AgendaScreenProps) {
  const { reservations, collaborators: allCollaborators } = useApp();
  const [view, setView] = useState<"day" | "week">("day");
  const [selectedCollaborator, setSelectedCollaborator] = useState("all");
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedReservation, setSelectedReservation] = useState<string | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const collaborators = [
    { id: "all", name: "Todos" },
    ...allCollaborators.map(c => ({ id: c.id, name: c.name })),
  ];

  const hours = Array.from({ length: 12 }, (_, i) => i + 9); // 9:00 - 20:00

  const handlePrevDay = () => {
    setCurrentDate(addDays(currentDate, -1));
  };

  const handleNextDay = () => {
    setCurrentDate(addDays(currentDate, 1));
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Filter reservations for current date and collaborator
  const filteredReservations = useMemo(() => {
    const dateStr = format(currentDate, "yyyy-MM-dd");
    return reservations.filter(r => {
      const matchesDate = r.date === dateStr;
      const matchesCollaborator = selectedCollaborator === "all" || r.collaboratorId === selectedCollaborator;
      return matchesDate && matchesCollaborator && r.status === "confirmed";
    });
  }, [reservations, currentDate, selectedCollaborator]);

  const handleReservationClick = (reservationId: string) => {
    setSelectedReservation(reservationId);
    setDetailsOpen(true);
  };

  const selectedReservationData = reservations.find(r => r.id === selectedReservation);

  return (
    <Layout currentScreen="agenda" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
            Agenda
          </h1>
          <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
            Gestiona tus citas y horarios
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
            {/* Date Navigation */}
            <div className="flex items-center gap-3">
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handlePrevDay}
                className="border-[#4A47FF] text-[#4A47FF]"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <span className="font-medium text-[#3A3A3A] min-w-[200px] text-center" style={{ fontWeight: 500 }}>
                {format(currentDate, "EEEE, d 'de' MMMM yyyy", { locale: es })}
              </span>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleNextDay}
                className="border-[#4A47FF] text-[#4A47FF]"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={handleToday}
                className="border-[#4A47FF] text-[#4A47FF] ml-2"
              >
                Hoy
              </Button>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
              <Select value={selectedCollaborator} onValueChange={setSelectedCollaborator}>
                <SelectTrigger className="w-full sm:w-[200px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {collaborators.map((collab) => (
                    <SelectItem key={collab.id} value={collab.id}>
                      {collab.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              {/* Time slots */}
              {hours.map((hour) => {
                const hourReservations = filteredReservations.filter(r => {
                  const reservationHour = parseInt(r.time.split(":")[0]);
                  return reservationHour === hour;
                });

                return (
                  <div
                    key={hour}
                    className="flex border-b border-[#F7F7F7] hover:bg-[#F7F7F7]/50 transition-colors"
                  >
                    <div className="w-20 p-4 border-r border-[#F7F7F7] flex-shrink-0">
                      <span className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                        {hour}:00
                      </span>
                    </div>
                    <div className="flex-1 p-2 min-h-[80px] relative">
                      {hourReservations.map((reservation) => (
                        <div
                          key={reservation.id}
                          onClick={() => handleReservationClick(reservation.id)}
                          className="bg-[#4A47FF] text-white p-3 rounded-lg mb-2 shadow-md hover:shadow-lg transition-shadow cursor-pointer"
                        >
                          <p className="font-medium text-sm" style={{ fontWeight: 500 }}>
                            {reservation.time} - {reservation.clientName}
                          </p>
                          <p className="text-xs opacity-90" style={{ fontWeight: 400 }}>
                            {reservation.serviceName} • {reservation.collaboratorName}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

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
                    {format(new Date(selectedReservationData.date), "PPP", { locale: es })} a las {selectedReservationData.time}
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