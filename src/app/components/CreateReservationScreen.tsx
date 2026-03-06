import { useState } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Calendar } from "./ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { CalendarIcon, Save, UserPlus } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";

interface CreateReservationScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function CreateReservationScreen({ onNavigate, onLogout }: CreateReservationScreenProps) {
  const { clients, services, collaborators, addReservation, addClient } = useApp();
  const [date, setDate] = useState<Date>();
  const [client, setClient] = useState("");
  const [service, setService] = useState("");
  const [collaborator, setCollaborator] = useState("");
  const [time, setTime] = useState("");
  const [calendarOpen, setCalendarOpen] = useState(false);
  
  // New client dialog
  const [newClientDialogOpen, setNewClientDialogOpen] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientEmail, setNewClientEmail] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");

  const handleAddNewClient = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newClientName || !newClientEmail || !newClientPhone) {
      toast.error("Por favor completa todos los campos del cliente");
      return;
    }

    const newClient = addClient({
      name: newClientName,
      email: newClientEmail,
      phone: newClientPhone,
    });

    setClient(newClient.id);
    setNewClientDialogOpen(false);
    setNewClientName("");
    setNewClientEmail("");
    setNewClientPhone("");
    toast.success("Cliente agregado exitosamente");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!date) {
      toast.error("Por favor selecciona una fecha");
      return;
    }

    if (!time) {
      toast.error("Por favor selecciona una hora");
      return;
    }

    const selectedClient = clients.find(c => c.id === client);
    const selectedService = services.find(s => s.id === service);
    const selectedCollaborator = collaborators.find(c => c.id === collaborator);

    if (!selectedClient || !selectedService || !selectedCollaborator) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    addReservation({
      clientId: selectedClient.id,
      clientName: selectedClient.name,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      collaboratorId: selectedCollaborator.id,
      collaboratorName: selectedCollaborator.name,
      date: format(date, "yyyy-MM-dd"),
      time,
      status: "confirmed",
    });

    toast.success("Reserva creada exitosamente");
    onNavigate("dashboard");
  };

  const timeSlots = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "12:00", "12:30", "13:00", "13:30", "14:00", "14:30",
    "15:00", "15:30", "16:00", "16:30", "17:00", "17:30",
    "18:00", "18:30", "19:00", "19:30", "20:00"
  ];

  return (
    <Layout currentScreen="create-reservation" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
            Nueva Reserva
          </h1>
          <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
            Completa los datos de la reserva
          </p>
        </div>

        {/* Form */}
        <div className="bg-white rounded-lg shadow-md p-6 max-w-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="client">Cliente</Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setNewClientDialogOpen(true)}
                  className="text-[#4A47FF] hover:text-[#3A37EF] hover:bg-[#F7F7F7]"
                  style={{ fontWeight: 500 }}
                >
                  <UserPlus className="w-4 h-4 mr-1" />
                  Nuevo Cliente
                </Button>
              </div>
              <Select value={client} onValueChange={setClient} required>
                <SelectTrigger className="bg-[#F7F7F7] border-0">
                  <SelectValue placeholder="Selecciona un cliente" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} - {c.phone}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="service">Servicio</Label>
              <Select value={service} onValueChange={setService} required>
                <SelectTrigger className="bg-[#F7F7F7] border-0">
                  <SelectValue placeholder="Selecciona un servicio" />
                </SelectTrigger>
                <SelectContent>
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} - ${s.price} ({s.duration} min)
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="collaborator">Colaborador</Label>
              <Select value={collaborator} onValueChange={setCollaborator} required>
                <SelectTrigger className="bg-[#F7F7F7] border-0">
                  <SelectValue placeholder="Selecciona un colaborador" />
                </SelectTrigger>
                <SelectContent>
                  {collaborators.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name} - {c.specialty}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Fecha</Label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start text-left bg-[#F7F7F7] border-0 hover:bg-[#EFEFEF]"
                    style={{ fontWeight: 400 }}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {date ? format(date, "PPP", { locale: es }) : "Selecciona una fecha"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start" sideOffset={8} style={{ zIndex: 9999 }}>
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(selectedDate) => {
                      setDate(selectedDate);
                      if (selectedDate) {
                        setCalendarOpen(false);
                      }
                    }}
                    initialFocus
                    disabled={(dateToCheck) => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      return dateToCheck < today;
                    }}
                    locale={es}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="time">Hora</Label>
              <Select value={time} onValueChange={setTime} required>
                <SelectTrigger className="bg-[#F7F7F7] border-0">
                  <SelectValue placeholder="Selecciona una hora" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((slot) => (
                    <SelectItem key={slot} value={slot}>
                      {slot}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => onNavigate("dashboard")}
                className="flex-1 border-[#7D7D7D] text-[#7D7D7D]"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                style={{ fontWeight: 500 }}
              >
                <Save className="w-4 h-4 mr-2" />
                Guardar Reserva
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* New Client Dialog */}
      <Dialog open={newClientDialogOpen} onOpenChange={setNewClientDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontWeight: 700 }}>Agregar Nuevo Cliente</DialogTitle>
            <DialogDescription>
              Completa los datos del nuevo cliente para agregarlo a tu base de datos.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddNewClient} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newClientName">Nombre Completo</Label>
              <Input
                id="newClientName"
                type="text"
                placeholder="Juan Pérez"
                value={newClientName}
                onChange={(e) => setNewClientName(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newClientEmail">Correo Electrónico</Label>
              <Input
                id="newClientEmail"
                type="email"
                placeholder="juan@email.com"
                value={newClientEmail}
                onChange={(e) => setNewClientEmail(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newClientPhone">Teléfono</Label>
              <Input
                id="newClientPhone"
                type="tel"
                placeholder="+1 234 567 8900"
                value={newClientPhone}
                onChange={(e) => setNewClientPhone(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setNewClientDialogOpen(false);
                  setNewClientName("");
                  setNewClientEmail("");
                  setNewClientPhone("");
                }}
                className="flex-1 border-[#7D7D7D] text-[#7D7D7D]"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                style={{ fontWeight: 500 }}
              >
                <UserPlus className="w-4 h-4 mr-2" />
                Agregar Cliente
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}