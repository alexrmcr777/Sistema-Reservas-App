import { createContext, useContext, useState, ReactNode } from "react";

// Types
export interface Service {
  id: string;
  name: string;
  duration: number; // en minutos
  price: number;
}

export interface Collaborator {
  id: string;
  name: string;
  specialty: string;
  email: string;
  phone: string;
  avatar: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  visits: number;
  lastVisit: string;
}

export interface Reservation {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  collaboratorId: string;
  collaboratorName: string;
  date: string; // formato YYYY-MM-DD
  time: string; // formato HH:mm
  status: "confirmed" | "cancelled";
}

interface AppContextType {
  // Services
  services: Service[];
  addService: (service: Omit<Service, "id">) => void;
  updateService: (id: string, service: Omit<Service, "id">) => void;
  deleteService: (id: string) => void;
  
  // Collaborators
  collaborators: Collaborator[];
  addCollaborator: (collaborator: Omit<Collaborator, "id" | "avatar">) => void;
  updateCollaborator: (id: string, collaborator: Omit<Collaborator, "id" | "avatar">) => void;
  deleteCollaborator: (id: string) => void;
  
  // Clients
  clients: Client[];
  addClient: (client: Omit<Client, "id" | "visits" | "lastVisit">) => Client;
  updateClient: (id: string, client: Omit<Client, "id" | "visits" | "lastVisit">) => void;
  deleteClient: (id: string) => void;
  
  // Reservations
  reservations: Reservation[];
  addReservation: (reservation: Omit<Reservation, "id">) => void;
  updateReservation: (id: string, reservation: Partial<Reservation>) => void;
  deleteReservation: (id: string) => void;
  
  // Business Info
  businessInfo: {
    name: string;
    email: string;
    phone: string;
    address: string;
    openTime: string;
    closeTime: string;
    category: string;
    profileImage: string;
  };
  updateBusinessInfo: (info: Partial<typeof businessInfo>) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  // Initial data
  const [services, setServices] = useState<Service[]>([
    { id: "1", name: "Corte de Cabello", duration: 60, price: 25 },
    { id: "2", name: "Barba y Bigote", duration: 30, price: 15 },
    { id: "3", name: "Manicure", duration: 45, price: 20 },
    { id: "4", name: "Pedicure", duration: 60, price: 30 },
    { id: "5", name: "Masaje Relajante", duration: 90, price: 50 },
    { id: "6", name: "Tinte de Cabello", duration: 120, price: 45 },
  ]);

  const [collaborators, setCollaborators] = useState<Collaborator[]>([
    { id: "1", name: "Ana López", specialty: "Estilista Senior", email: "ana@example.com", phone: "+1 234 567 8901", avatar: "AL" },
    { id: "2", name: "Carlos Ruiz", specialty: "Barbero", email: "carlos@example.com", phone: "+1 234 567 8902", avatar: "CR" },
    { id: "3", name: "Sofia Torres", specialty: "Manicurista", email: "sofia@example.com", phone: "+1 234 567 8903", avatar: "ST" },
    { id: "4", name: "María Flores", specialty: "Masajista", email: "maria@example.com", phone: "+1 234 567 8904", avatar: "MF" },
  ]);

  const [clients, setClients] = useState<Client[]>([
    { id: "1", name: "María González", email: "maria@example.com", phone: "+1 234 567 8901", visits: 24, lastVisit: "15 Feb 2026" },
    { id: "2", name: "Juan Pérez", email: "juan@example.com", phone: "+1 234 567 8902", visits: 18, lastVisit: "16 Feb 2026" },
    { id: "3", name: "Laura Martínez", email: "laura@example.com", phone: "+1 234 567 8903", visits: 32, lastVisit: "17 Feb 2026" },
    { id: "4", name: "Pedro Sánchez", email: "pedro@example.com", phone: "+1 234 567 8904", visits: 12, lastVisit: "14 Feb 2026" },
    { id: "5", name: "Carmen Díaz", email: "carmen@example.com", phone: "+1 234 567 8905", visits: 27, lastVisit: "17 Feb 2026" },
  ]);

  const [reservations, setReservations] = useState<Reservation[]>([
    { id: "1", clientId: "1", clientName: "María González", serviceId: "1", serviceName: "Corte de Cabello", collaboratorId: "1", collaboratorName: "Ana López", date: "2026-03-04", time: "10:00", status: "confirmed" },
    { id: "2", clientId: "2", clientName: "Juan Pérez", serviceId: "2", serviceName: "Barba y Bigote", collaboratorId: "2", collaboratorName: "Carlos Ruiz", date: "2026-03-04", time: "11:30", status: "confirmed" },
    { id: "3", clientId: "3", clientName: "Laura Martínez", serviceId: "3", serviceName: "Manicure", collaboratorId: "3", collaboratorName: "Sofia Torres", date: "2026-03-04", time: "13:00", status: "confirmed" },
    { id: "4", clientId: "4", clientName: "Pedro Sánchez", serviceId: "1", serviceName: "Corte de Cabello", collaboratorId: "1", collaboratorName: "Ana López", date: "2026-03-04", time: "14:30", status: "confirmed" },
    { id: "5", clientId: "5", clientName: "Carmen Díaz", serviceId: "5", serviceName: "Masaje Relajante", collaboratorId: "4", collaboratorName: "María Flores", date: "2026-03-05", time: "16:00", status: "confirmed" },
    { id: "6", clientId: "1", clientName: "María González", serviceId: "6", serviceName: "Tinte de Cabello", collaboratorId: "1", collaboratorName: "Ana López", date: "2026-03-03", time: "15:00", status: "cancelled" },
    { id: "7", clientId: "3", clientName: "Laura Martínez", serviceId: "4", serviceName: "Pedicure", collaboratorId: "3", collaboratorName: "Sofia Torres", date: "2026-03-06", time: "10:00", status: "confirmed" },
  ]);

  const [businessInfo, setBusinessInfo] = useState({
    name: "Mi Salón de Belleza",
    email: "negocio@email.com",
    phone: "+1 234 567 8900",
    address: "Calle Principal 123",
    openTime: "09:00",
    closeTime: "20:00",
    category: "salon",
    profileImage: "",
  });

  // Service functions
  const addService = (service: Omit<Service, "id">) => {
    const newService = { ...service, id: Date.now().toString() };
    setServices([...services, newService]);
  };

  const updateService = (id: string, service: Omit<Service, "id">) => {
    setServices(services.map(s => s.id === id ? { ...service, id } : s));
  };

  const deleteService = (id: string) => {
    setServices(services.filter(s => s.id !== id));
  };

  // Collaborator functions
  const addCollaborator = (collaborator: Omit<Collaborator, "id" | "avatar">) => {
    const nameParts = collaborator.name.split(" ");
    const avatar = nameParts.length >= 2 
      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      : collaborator.name.slice(0, 2).toUpperCase();
    
    const newCollaborator = { ...collaborator, id: Date.now().toString(), avatar };
    setCollaborators([...collaborators, newCollaborator]);
  };

  const updateCollaborator = (id: string, collaborator: Omit<Collaborator, "id" | "avatar">) => {
    const nameParts = collaborator.name.split(" ");
    const avatar = nameParts.length >= 2 
      ? `${nameParts[0][0]}${nameParts[1][0]}`.toUpperCase()
      : collaborator.name.slice(0, 2).toUpperCase();
    
    setCollaborators(collaborators.map(c => c.id === id ? { ...collaborator, id, avatar } : c));
  };

  const deleteCollaborator = (id: string) => {
    setCollaborators(collaborators.filter(c => c.id !== id));
  };

  // Client functions
  const addClient = (client: Omit<Client, "id" | "visits" | "lastVisit">) => {
    const newClient = { 
      ...client, 
      id: Date.now().toString(), 
      visits: 0, 
      lastVisit: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" })
    };
    setClients([...clients, newClient]);
    return newClient;
  };

  const updateClient = (id: string, client: Omit<Client, "id" | "visits" | "lastVisit">) => {
    setClients(clients.map(c => c.id === id ? { ...c, ...client } : c));
  };

  const deleteClient = (id: string) => {
    setClients(clients.filter(c => c.id !== id));
  };

  // Reservation functions
  const addReservation = (reservation: Omit<Reservation, "id">) => {
    const newReservation = { ...reservation, id: Date.now().toString() };
    setReservations([...reservations, newReservation]);
    
    // Update client's last visit and visit count
    setClients(clients.map(c => 
      c.id === reservation.clientId 
        ? { ...c, visits: c.visits + 1, lastVisit: new Date().toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" }) }
        : c
    ));
  };

  const updateReservation = (id: string, reservation: Partial<Reservation>) => {
    setReservations(reservations.map(r => r.id === id ? { ...r, ...reservation } : r));
  };

  const deleteReservation = (id: string) => {
    setReservations(reservations.filter(r => r.id !== id));
  };

  const updateBusinessInfo = (info: Partial<typeof businessInfo>) => {
    setBusinessInfo({ ...businessInfo, ...info });
  };

  return (
    <AppContext.Provider value={{
      services,
      addService,
      updateService,
      deleteService,
      collaborators,
      addCollaborator,
      updateCollaborator,
      deleteCollaborator,
      clients,
      addClient,
      updateClient,
      deleteClient,
      reservations,
      addReservation,
      updateReservation,
      deleteReservation,
      businessInfo,
      updateBusinessInfo,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within AppProvider");
  }
  return context;
}