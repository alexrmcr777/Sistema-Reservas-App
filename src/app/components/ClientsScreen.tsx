import { useState } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";

interface ClientsScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function ClientsScreen({ onNavigate, onLogout }: ClientsScreenProps) {
  const { clients, addClient, updateClient, deleteClient } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingClient) {
      updateClient(editingClient, {
        name,
        email,
        phone,
      });
      toast.success("Cliente actualizado correctamente");
    } else {
      addClient({
        name,
        email,
        phone,
      });
      toast.success("Cliente agregado correctamente");
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (clientId: string) => {
    const client = clients.find(c => c.id === clientId);
    if (client) {
      setName(client.name);
      setEmail(client.email);
      setPhone(client.phone);
      setEditingClient(clientId);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (clientId: string) => {
    setClientToDelete(clientId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (clientToDelete) {
      deleteClient(clientToDelete);
      toast.success("Cliente eliminado correctamente");
      setDeleteDialogOpen(false);
      setClientToDelete(null);
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPhone("");
    setEditingClient(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    setIsDialogOpen(open);
  };

  const filteredClients = clients.filter(client =>
    client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    client.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout currentScreen="clients" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
          <div>
            <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
              Clientes
            </h1>
            <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
              Gestiona tu base de clientes
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                style={{ fontWeight: 500 }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Cliente
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle style={{ fontWeight: 700 }}>
                  {editingClient ? "Editar Cliente" : "Nuevo Cliente"}
                </DialogTitle>
                <DialogDescription>
                  {editingClient ? "Actualiza la información del cliente" : "Agrega un nuevo cliente"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre completo</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: María González"
                    className="bg-[#F7F7F7] border-0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="bg-[#F7F7F7] border-0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 234 567 8900"
                    className="bg-[#F7F7F7] border-0"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                  style={{ fontWeight: 500 }}
                >
                  {editingClient ? "Actualizar" : "Guardar"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
            <Input
              type="text"
              placeholder="Buscar cliente por nombre o email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-0 shadow-md"
            />
          </div>
        </div>

        {/* Clients Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-[#F7F7F7]">
                <tr>
                  <th className="text-left p-4 text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    Nombre
                  </th>
                  <th className="text-left p-4 text-[#3A3A3A] hidden md:table-cell" style={{ fontWeight: 500 }}>
                    Email
                  </th>
                  <th className="text-left p-4 text-[#3A3A3A] hidden lg:table-cell" style={{ fontWeight: 500 }}>
                    Teléfono
                  </th>
                  <th className="text-left p-4 text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    Visitas
                  </th>
                  <th className="text-left p-4 text-[#3A3A3A] hidden sm:table-cell" style={{ fontWeight: 500 }}>
                    Última Visita
                  </th>
                  <th className="text-left p-4 text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id} className="border-t border-[#F7F7F7] hover:bg-[#F7F7F7]/50 transition-colors">
                    <td className="p-4">
                      <p className="font-medium text-[#3A3A3A]" style={{ fontWeight: 500 }}>
                        {client.name}
                      </p>
                      <p className="text-sm text-[#7D7D7D] md:hidden" style={{ fontWeight: 400 }}>
                        {client.email}
                      </p>
                    </td>
                    <td className="p-4 text-[#7D7D7D] hidden md:table-cell" style={{ fontWeight: 400 }}>
                      {client.email}
                    </td>
                    <td className="p-4 text-[#7D7D7D] hidden lg:table-cell" style={{ fontWeight: 400 }}>
                      {client.phone}
                    </td>
                    <td className="p-4">
                      <span className="inline-flex items-center justify-center w-10 h-10 bg-[#4A47FF] text-white rounded-full" style={{ fontWeight: 500 }}>
                        {client.visits}
                      </span>
                    </td>
                    <td className="p-4 text-[#7D7D7D] hidden sm:table-cell" style={{ fontWeight: 400 }}>
                      {client.lastVisit}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(client.id)}
                          className="border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteClick(client.id)}
                          className="border-[#FF4747] text-[#FF4747] hover:bg-[#FF4747] hover:text-white"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar cliente?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. El cliente será eliminado permanentemente.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeleteConfirm}
                className="bg-[#FF4747] hover:bg-[#E03E3E]"
              >
                Eliminar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </Layout>
  );
}