import { useState } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Plus, Edit, Trash2, User } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";

interface CollaboratorsScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function CollaboratorsScreen({ onNavigate, onLogout }: CollaboratorsScreenProps) {
  const { collaborators, addCollaborator, updateCollaborator, deleteCollaborator } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCollaborator, setEditingCollaborator] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [collaboratorToDelete, setCollaboratorToDelete] = useState<string | null>(null);
  
  const [name, setName] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingCollaborator) {
      updateCollaborator(editingCollaborator, {
        name,
        specialty,
        email,
        phone,
      });
      toast.success("Colaborador actualizado correctamente");
    } else {
      addCollaborator({
        name,
        specialty,
        email,
        phone,
      });
      toast.success("Colaborador agregado correctamente");
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (collaboratorId: string) => {
    const collaborator = collaborators.find(c => c.id === collaboratorId);
    if (collaborator) {
      setName(collaborator.name);
      setSpecialty(collaborator.specialty);
      setEmail(collaborator.email);
      setPhone(collaborator.phone);
      setEditingCollaborator(collaboratorId);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (collaboratorId: string) => {
    setCollaboratorToDelete(collaboratorId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (collaboratorToDelete) {
      deleteCollaborator(collaboratorToDelete);
      toast.success("Colaborador eliminado correctamente");
      setDeleteDialogOpen(false);
      setCollaboratorToDelete(null);
    }
  };

  const resetForm = () => {
    setName("");
    setSpecialty("");
    setEmail("");
    setPhone("");
    setEditingCollaborator(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    setIsDialogOpen(open);
  };

  return (
    <Layout currentScreen="collaborators" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
          <div>
            <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
              Colaboradores
            </h1>
            <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
              Gestiona tu equipo de trabajo
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                style={{ fontWeight: 500 }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Colaborador
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle style={{ fontWeight: 700 }}>
                  {editingCollaborator ? "Editar Colaborador" : "Nuevo Colaborador"}
                </DialogTitle>
                <DialogDescription>
                  {editingCollaborator ? "Actualiza la información del colaborador" : "Añade un nuevo colaborador a tu equipo"}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nombre completo</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ej: Juan Pérez"
                    className="bg-[#F7F7F7] border-0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialty">Especialidad</Label>
                  <Input
                    id="specialty"
                    value={specialty}
                    onChange={(e) => setSpecialty(e.target.value)}
                    placeholder="Ej: Estilista"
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
                  {editingCollaborator ? "Actualizar" : "Guardar"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Collaborators Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collaborators.map((collaborator) => (
            <div
              key={collaborator.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-[#4A47FF] flex items-center justify-center text-white flex-shrink-0" style={{ fontWeight: 700 }}>
                  {collaborator.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-[#3A3A3A] truncate" style={{ fontWeight: 700 }}>
                    {collaborator.name}
                  </h3>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                    {collaborator.specialty}
                  </p>
                </div>
              </div>

              <div className="space-y-2 mb-4 text-sm text-[#7D7D7D]">
                <p style={{ fontWeight: 400 }} className="truncate">{collaborator.email}</p>
                <p style={{ fontWeight: 400 }}>{collaborator.phone}</p>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(collaborator.id)}
                  className="flex-1 border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteClick(collaborator.id)}
                  className="border-[#FF4747] text-[#FF4747] hover:bg-[#FF4747] hover:text-white"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>¿Eliminar colaborador?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. El colaborador será eliminado permanentemente.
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