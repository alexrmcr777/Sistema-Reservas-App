import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Calendar } from "./ui/calendar";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { ArrowLeft, Check, MapPin, Phone, Mail, Clock } from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";

interface PublicHomeScreenProps {
  onBack: () => void;
}

export function PublicHomeScreen({ onBack }: PublicHomeScreenProps) {
  const { services, collaborators, businessInfo, addReservation, addClient } = useApp();
  const [step, setStep] = useState<"home" | "service" | "collaborator" | "date" | "contact" | "confirmation">("home");
  const [selectedService, setSelectedService] = useState<string>("");
  const [selectedCollaborator, setSelectedCollaborator] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedTime, setSelectedTime] = useState<string>("");
  
  // Contact info
  const [clientName, setClientName] = useState("");
  const [clientEmail, setClientEmail] = useState("");
  const [clientPhone, setClientPhone] = useState("");

  const timeSlots = [
    "09:00", "10:00", "11:00", "12:00", "13:00", 
    "14:00", "15:00", "16:00", "17:00", "18:00"
  ];

  const handleConfirm = () => {
    if (!clientName || !clientEmail || !clientPhone) {
      toast.error("Por favor completa todos los datos de contacto");
      return;
    }

    // Create or get client
    const newClient = addClient({
      name: clientName,
      email: clientEmail,
      phone: clientPhone,
    });

    // Create reservation
    const service = services.find(s => s.id === selectedService);
    const collaborator = collaborators.find(c => c.id === selectedCollaborator);

    if (service && collaborator && selectedDate) {
      addReservation({
        clientId: Date.now().toString(), // temporary ID since we don't return the new client ID
        clientName,
        serviceId: service.id,
        serviceName: service.name,
        collaboratorId: collaborator.id,
        collaboratorName: collaborator.name,
        date: format(selectedDate, "yyyy-MM-dd"),
        time: selectedTime,
        status: "confirmed",
      });

      setStep("confirmation");
    }
  };

  const resetBooking = () => {
    setStep("home");
    setSelectedService("");
    setSelectedCollaborator("");
    setSelectedDate(undefined);
    setSelectedTime("");
    setClientName("");
    setClientEmail("");
    setClientPhone("");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#4A47FF] to-[#7D7AFF]">
      {/* Header */}
      <div className="bg-white shadow-md p-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {step !== "home" && step !== "confirmation" && (
              <button
                onClick={() => {
                  if (step === "service") setStep("home");
                  else if (step === "collaborator") setStep("service");
                  else if (step === "date") setStep("collaborator");
                  else if (step === "contact") setStep("date");
                }}
                className="text-[#4A47FF] hover:opacity-80"
              >
                <ArrowLeft className="w-6 h-6" />
              </button>
            )}
            <h1 className="font-bold text-[#4A47FF]" style={{ fontWeight: 700 }}>
              {businessInfo.name}
            </h1>
          </div>
          <button
            onClick={onBack}
            className="text-sm text-[#7D7D7D] hover:text-[#3A3A3A]"
            style={{ fontWeight: 500 }}
          >
            Panel Admin
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto p-4 lg:p-8">
        {/* Home/Business Info */}
        {step === "home" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
              <h2 className="font-bold text-[#3A3A3A] mb-4" style={{ fontWeight: 700 }}>
                Bienvenido
              </h2>
              <p className="text-[#7D7D7D] mb-8" style={{ fontWeight: 400 }}>
                Reserva tu cita en línea de forma fácil y rápida
              </p>

              <div className="space-y-4 mb-8 text-left max-w-md mx-auto">
                <div className="flex items-center gap-3 text-[#7D7D7D]">
                  <MapPin className="w-5 h-5 text-[#4A47FF]" />
                  <span style={{ fontWeight: 400 }}>{businessInfo.address}</span>
                </div>
                <div className="flex items-center gap-3 text-[#7D7D7D]">
                  <Phone className="w-5 h-5 text-[#4A47FF]" />
                  <span style={{ fontWeight: 400 }}>{businessInfo.phone}</span>
                </div>
                <div className="flex items-center gap-3 text-[#7D7D7D]">
                  <Mail className="w-5 h-5 text-[#4A47FF]" />
                  <span style={{ fontWeight: 400 }}>{businessInfo.email}</span>
                </div>
              </div>

              <Button
                onClick={() => setStep("service")}
                className="w-full max-w-md bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                style={{ fontWeight: 500 }}
              >
                Reservar Ahora
              </Button>
            </div>
          </div>
        )}

        {/* Select Service */}
        {step === "service" && (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-2xl p-6">
              <h2 className="font-bold text-[#3A3A3A] mb-6" style={{ fontWeight: 700 }}>
                Selecciona un Servicio
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {services.map((service) => (
                  <Card
                    key={service.id}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedService === service.id
                        ? "border-2 border-[#4A47FF] bg-[#F7F7F7]"
                        : "border-0"
                    }`}
                    onClick={() => setSelectedService(service.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-[#3A3A3A]" style={{ fontWeight: 700 }}>
                          {service.name}
                        </h3>
                        {selectedService === service.id && (
                          <Check className="w-5 h-5 text-[#4A47FF]" />
                        )}
                      </div>
                      <div className="flex items-center gap-4 text-sm text-[#7D7D7D]">
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          <span style={{ fontWeight: 400 }}>{service.duration} min</span>
                        </div>
                        <span className="font-medium text-[#4A47FF]" style={{ fontWeight: 500 }}>
                          ${service.price}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <Button
                onClick={() => setStep("collaborator")}
                disabled={!selectedService}
                className="w-full mt-6 bg-[#4A47FF] hover:bg-[#3A37EF] text-white disabled:opacity-50"
                style={{ fontWeight: 500 }}
              >
                Continuar
              </Button>
            </div>
          </div>
        )}

        {/* Select Collaborator */}
        {step === "collaborator" && (
          <div className="bg-white rounded-lg shadow-2xl p-6">
            <h2 className="font-bold text-[#3A3A3A] mb-6" style={{ fontWeight: 700 }}>
              Selecciona un Colaborador
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {collaborators.map((collab) => (
                <Card
                  key={collab.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    selectedCollaborator === collab.id
                      ? "border-2 border-[#4A47FF] bg-[#F7F7F7]"
                      : "border-0"
                  }`}
                  onClick={() => setSelectedCollaborator(collab.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#4A47FF] flex items-center justify-center text-white flex-shrink-0" style={{ fontWeight: 700 }}>
                        {collab.avatar}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-bold text-[#3A3A3A]" style={{ fontWeight: 700 }}>
                          {collab.name}
                        </h3>
                        <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                          {collab.specialty}
                        </p>
                      </div>
                      {selectedCollaborator === collab.id && (
                        <Check className="w-5 h-5 text-[#4A47FF]" />
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <Button
              onClick={() => setStep("date")}
              disabled={!selectedCollaborator}
              className="w-full mt-6 bg-[#4A47FF] hover:bg-[#3A37EF] text-white disabled:opacity-50"
              style={{ fontWeight: 500 }}
            >
              Continuar
            </Button>
          </div>
        )}

        {/* Select Date & Time */}
        {step === "date" && (
          <div className="bg-white rounded-lg shadow-2xl p-6">
            <h2 className="font-bold text-[#3A3A3A] mb-6" style={{ fontWeight: 700 }}>
              Selecciona Fecha y Hora
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div>
                <h3 className="font-medium text-[#3A3A3A] mb-4" style={{ fontWeight: 500 }}>
                  Fecha
                </h3>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border shadow-sm"
                  disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                />
              </div>
              <div>
                <h3 className="font-medium text-[#3A3A3A] mb-4" style={{ fontWeight: 500 }}>
                  Hora disponible
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {timeSlots.map((time) => (
                    <Button
                      key={time}
                      variant={selectedTime === time ? "default" : "outline"}
                      className={
                        selectedTime === time
                          ? "bg-[#4A47FF] text-white"
                          : "border-[#7D7D7D] text-[#7D7D7D] hover:border-[#4A47FF] hover:text-[#4A47FF]"
                      }
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </Button>
                  ))}
                </div>
              </div>
            </div>
            <Button
              onClick={() => setStep("contact")}
              disabled={!selectedDate || !selectedTime}
              className="w-full mt-6 bg-[#4A47FF] hover:bg-[#3A37EF] text-white disabled:opacity-50"
              style={{ fontWeight: 500 }}
            >
              Continuar
            </Button>
          </div>
        )}

        {/* Contact Information */}
        {step === "contact" && (
          <div className="bg-white rounded-lg shadow-2xl p-6">
            <h2 className="font-bold text-[#3A3A3A] mb-6" style={{ fontWeight: 700 }}>
              Datos de Contacto
            </h2>
            <div className="space-y-4 max-w-md mx-auto">
              <div className="space-y-2">
                <Label htmlFor="name">Nombre completo</Label>
                <Input
                  id="name"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Tu nombre"
                  className="bg-[#F7F7F7] border-0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="tu@email.com"
                  className="bg-[#F7F7F7] border-0"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Teléfono</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  placeholder="+1 234 567 8900"
                  className="bg-[#F7F7F7] border-0"
                  required
                />
              </div>
            </div>
            <Button
              onClick={handleConfirm}
              className="w-full mt-6 bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
              style={{ fontWeight: 500 }}
            >
              Confirmar Reserva
            </Button>
          </div>
        )}

        {/* Confirmation */}
        {step === "confirmation" && (
          <div className="bg-white rounded-lg shadow-2xl p-8 text-center">
            <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check className="w-8 h-8 text-white" />
            </div>
            <h2 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
              ¡Reserva Confirmada!
            </h2>
            <p className="text-[#7D7D7D] mb-6" style={{ fontWeight: 400 }}>
              Tu cita ha sido agendada exitosamente
            </p>

            <div className="bg-[#F7F7F7] rounded-lg p-6 mb-6 text-left max-w-md mx-auto">
              <div className="space-y-3">
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Servicio:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {services.find((s) => s.id === selectedService)?.name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Colaborador:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {collaborators.find((c) => c.id === selectedCollaborator)?.name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>Fecha y Hora:</p>
                  <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    {selectedDate && format(selectedDate, "PPP", { locale: es })} a las {selectedTime}
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={resetBooking}
              className="w-full max-w-md bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
              style={{ fontWeight: 500 }}
            >
              Hacer Otra Reserva
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}