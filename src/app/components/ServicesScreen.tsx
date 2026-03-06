import { useState } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from "./ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "./ui/alert-dialog";
import { Plus, Edit, Trash2, Clock, DollarSign } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";

interface ServicesScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function ServicesScreen({ onNavigate, onLogout }: ServicesScreenProps) {
  const { services, addService, updateService, deleteService } = useApp();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);
  
  const [serviceName, setServiceName] = useState("");
  const [duration, setDuration] = useState("");
  const [price, setPrice] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingService) {
      updateService(editingService, {
        name: serviceName,
        duration: parseInt(duration),
        price: parseFloat(price),
      });
      toast.success("Servicio actualizado correctamente");
    } else {
      addService({
        name: serviceName,
        duration: parseInt(duration),
        price: parseFloat(price),
      });
      toast.success("Servicio agregado correctamente");
    }
    
    setIsDialogOpen(false);
    resetForm();
  };

  const handleEdit = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    if (service) {
      setServiceName(service.name);
      setDuration(service.duration.toString());
      setPrice(service.price.toString());
      setEditingService(serviceId);
      setIsDialogOpen(true);
    }
  };

  const handleDeleteClick = (serviceId: string) => {
    setServiceToDelete(serviceId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (serviceToDelete) {
      deleteService(serviceToDelete);
      toast.success("Servicio eliminado correctamente");
      setDeleteDialogOpen(false);
      setServiceToDelete(null);
    }
  };

  const resetForm = () => {
    setServiceName("");
    setDuration("");
    setPrice("");
    setEditingService(null);
  };

  const handleDialogOpenChange = (open: boolean) => {
    if (!open) {
      resetForm();
    }
    setIsDialogOpen(open);
  };

  const editMode = !!editingService;

  return (
    <Layout currentScreen="services" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
          <div>
            <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
              Servicios
            </h1>
            <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
              Gestiona los servicios de tu negocio
            </p>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={handleDialogOpenChange}>
            <DialogTrigger asChild>
              <Button
                className="bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                style={{ fontWeight: 500 }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Agregar Servicio
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle style={{ fontWeight: 700 }}>
                  {editMode ? "Editar Servicio" : "Nuevo Servicio"}
                </DialogTitle>
                <DialogDescription>
                  {editMode ? "Modifica la información del servicio." : "Agrega un nuevo servicio a tu catálogo."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="serviceName">Nombre del servicio</Label>
                  <Input
                    id="serviceName"
                    value={serviceName}
                    onChange={(e) => setServiceName(e.target.value)}
                    placeholder="Ej: Corte de cabello"
                    className="bg-[#F7F7F7] border-0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="duration">Duración (minutos)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="60"
                    className="bg-[#F7F7F7] border-0"
                    min="1"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="price">Precio ($)</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="25"
                    className="bg-[#F7F7F7] border-0"
                    min="0"
                    required
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
                  style={{ fontWeight: 500 }}
                >
                  {editingService ? "Actualizar" : "Guardar"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((service) => (
            <div
              key={service.id}
              className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
            >
              <h3 className="font-bold text-[#3A3A3A] mb-4" style={{ fontWeight: 700 }}>
                {service.name}
              </h3>
              
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-2 text-[#7D7D7D]">
                  <Clock className="w-4 h-4" />
                  <span style={{ fontWeight: 400 }}>{service.duration} min</span>
                </div>
                <div className="flex items-center gap-2 text-[#7D7D7D]">
                  <DollarSign className="w-4 h-4" />
                  <span style={{ fontWeight: 400 }}>${service.price}</span>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleEdit(service.id)}
                  className="flex-1 border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Editar
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDeleteClick(service.id)}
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
              <AlertDialogTitle>¿Eliminar servicio?</AlertDialogTitle>
              <AlertDialogDescription>
                Esta acción no se puede deshacer. El servicio será eliminado permanentemente.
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