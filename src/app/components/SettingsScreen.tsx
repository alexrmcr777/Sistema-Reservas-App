import { useState, useEffect } from "react";
import { Layout } from "./Layout";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Save, Clock, Bell, CreditCard, Image, User, Lock, Upload, Building2 } from "lucide-react";
import { useApp } from "../contexts/AppContext";
import { toast } from "sonner";

interface SettingsScreenProps {
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function SettingsScreen({ onNavigate, onLogout }: SettingsScreenProps) {
  const { businessInfo, updateBusinessInfo } = useApp();
  
  const [businessName, setBusinessName] = useState(businessInfo.name);
  const [email, setEmail] = useState(businessInfo.email);
  const [phone, setPhone] = useState(businessInfo.phone);
  const [address, setAddress] = useState(businessInfo.address);
  const [category, setCategory] = useState(businessInfo.category);
  const [profileImage, setProfileImage] = useState(businessInfo.profileImage);
  
  const [openTime, setOpenTime] = useState(businessInfo.openTime);
  const [closeTime, setCloseTime] = useState(businessInfo.closeTime);
  
  const [emailReminders, setEmailReminders] = useState(true);
  const [smsReminders, setSmsReminders] = useState(true);
  const [reminderTime, setReminderTime] = useState("24");

  const [acceptCash, setAcceptCash] = useState(true);
  const [acceptCard, setAcceptCard] = useState(true);
  const [acceptTransfer, setAcceptTransfer] = useState(false);

  // Edit Profile Dialog
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [profileName, setProfileName] = useState("Administrador");
  const [profileEmail, setProfileEmail] = useState("admin@reservapro.com");
  const [profilePhone, setProfilePhone] = useState("+1 234 567 8900");
  const [profilePicture, setProfilePicture] = useState("");

  // Change Password Dialog
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    setBusinessName(businessInfo.name);
    setEmail(businessInfo.email);
    setPhone(businessInfo.phone);
    setAddress(businessInfo.address);
    setCategory(businessInfo.category);
    setProfileImage(businessInfo.profileImage);
    setOpenTime(businessInfo.openTime);
    setCloseTime(businessInfo.closeTime);
  }, [businessInfo]);

  const handleSave = () => {
    updateBusinessInfo({
      name: businessName,
      email,
      phone,
      address,
      category,
      profileImage,
      openTime,
      closeTime,
    });
    toast.success("Configuración guardada exitosamente");
  };

  const handleEditProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileName || !profileEmail || !profilePhone) {
      toast.error("Por favor completa todos los campos");
      return;
    }
    toast.success("Perfil actualizado exitosamente");
    setEditProfileOpen(false);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Las contraseñas no coinciden");
      return;
    }

    if (newPassword.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres");
      return;
    }

    // Simulate password change
    toast.success("Contraseña actualizada exitosamente");
    setChangePasswordOpen(false);
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <Layout currentScreen="settings" onNavigate={onNavigate} onLogout={onLogout}>
      <div className="p-4 lg:p-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
            Configuración
          </h1>
          <p className="text-[#7D7D7D]" style={{ fontWeight: 400 }}>
            Personaliza tu negocio y tu cuenta
          </p>
        </div>

        <div className="space-y-6 max-w-4xl">
          {/* Account Settings */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontWeight: 700 }}>
                <User className="w-5 h-5 text-[#4A47FF]" />
                Cuenta de Usuario
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => setEditProfileOpen(true)}
                variant="outline"
                className="w-full justify-start border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
                style={{ fontWeight: 500 }}
              >
                <User className="w-4 h-4 mr-2" />
                Editar Perfil
              </Button>
              <Button
                onClick={() => setChangePasswordOpen(true)}
                variant="outline"
                className="w-full justify-start border-[#4A47FF] text-[#4A47FF] hover:bg-[#4A47FF] hover:text-white"
                style={{ fontWeight: 500 }}
              >
                <Lock className="w-4 h-4 mr-2" />
                Cambiar Contraseña
              </Button>
            </CardContent>
          </Card>

          {/* Business Info */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontWeight: 700 }}>
                <Image className="w-5 h-5 text-[#4A47FF]" />
                Información del Negocio
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="businessName">Nombre del negocio</Label>
                <Input
                  id="businessName"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="bg-[#F7F7F7] border-0"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Correo electrónico</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[#F7F7F7] border-0"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="phone">Teléfono</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="bg-[#F7F7F7] border-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Dirección</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="bg-[#F7F7F7] border-0"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Rubro</Label>
                <Select
                  value={category}
                  onValueChange={(value) => setCategory(value)}
                >
                  <SelectTrigger className="bg-[#F7F7F7] border-0">
                    <SelectValue placeholder="Selecciona el rubro" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="salon">Salón de Belleza</SelectItem>
                    <SelectItem value="barbershop">Barbería</SelectItem>
                    <SelectItem value="spa">Spa</SelectItem>
                    <SelectItem value="nails">Centro de Uñas</SelectItem>
                    <SelectItem value="other">Otro</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="profileImage">Imagen de Perfil</Label>
                <Input
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        setProfileImage(reader.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="bg-[#F7F7F7] border-0"
                />
                {profileImage && (
                  <div className="mt-2">
                    <img
                      src={profileImage}
                      alt="Profile"
                      className="w-20 h-20 rounded-full"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Working Hours */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontWeight: 700 }}>
                <Clock className="w-5 h-5 text-[#4A47FF]" />
                Horarios de Trabajo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="openTime">Hora de apertura</Label>
                  <Input
                    id="openTime"
                    type="time"
                    value={openTime}
                    onChange={(e) => setOpenTime(e.target.value)}
                    className="bg-[#F7F7F7] border-0"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="closeTime">Hora de cierre</Label>
                  <Input
                    id="closeTime"
                    type="time"
                    value={closeTime}
                    onChange={(e) => setCloseTime(e.target.value)}
                    className="bg-[#F7F7F7] border-0"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reminders */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontWeight: 700 }}>
                <Bell className="w-5 h-5 text-[#4A47FF]" />
                Recordatorios
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Recordatorios por Email</Label>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                    Enviar emails a clientes antes de su cita
                  </p>
                </div>
                <Switch checked={emailReminders} onCheckedChange={setEmailReminders} />
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <Label>Recordatorios por SMS</Label>
                  <p className="text-sm text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                    Enviar mensajes de texto a clientes
                  </p>
                </div>
                <Switch checked={smsReminders} onCheckedChange={setSmsReminders} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reminderTime">Tiempo de anticipación (horas)</Label>
                <Input
                  id="reminderTime"
                  type="number"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="bg-[#F7F7F7] border-0"
                />
              </div>
            </CardContent>
          </Card>

          {/* Payment Methods */}
          <Card className="border-0 shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontWeight: 700 }}>
                <CreditCard className="w-5 h-5 text-[#4A47FF]" />
                Métodos de Pago
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Efectivo</Label>
                <Switch checked={acceptCash} onCheckedChange={setAcceptCash} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Tarjeta de crédito/débito</Label>
                <Switch checked={acceptCard} onCheckedChange={setAcceptCard} />
              </div>
              <div className="flex items-center justify-between">
                <Label>Transferencia bancaria</Label>
                <Switch checked={acceptTransfer} onCheckedChange={setAcceptTransfer} />
              </div>
            </CardContent>
          </Card>

          {/* Save Button */}
          <Button
            onClick={handleSave}
            className="w-full bg-[#4A47FF] hover:bg-[#3A37EF] text-white"
            style={{ fontWeight: 500 }}
          >
            <Save className="w-4 h-4 mr-2" />
            Guardar Cambios
          </Button>
        </div>
      </div>

      {/* Edit Profile Dialog */}
      <Dialog open={editProfileOpen} onOpenChange={setEditProfileOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontWeight: 700 }}>Editar Perfil</DialogTitle>
            <DialogDescription>
              Actualiza la información de tu perfil de usuario.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditProfile} className="space-y-4">
            {/* Profile Picture Preview */}
            {profilePicture && (
              <div className="flex justify-center">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-[#4A47FF] shadow-lg">
                  <img 
                    src={profilePicture} 
                    alt="Profile Preview" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="profilePicture">Foto de Perfil</Label>
              <Input
                id="profilePicture"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 5000000) {
                      toast.error("La imagen debe ser menor a 5MB");
                      return;
                    }
                    const reader = new FileReader();
                    reader.onloadend = () => {
                      setProfilePicture(reader.result as string);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
                className="bg-[#F7F7F7] border-0"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="profileName">Nombre Completo</Label>
              <Input
                id="profileName"
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profileEmail">Correo Electrónico</Label>
              <Input
                id="profileEmail"
                type="email"
                value={profileEmail}
                onChange={(e) => setProfileEmail(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="profilePhone">Teléfono</Label>
              <Input
                id="profilePhone"
                type="tel"
                value={profilePhone}
                onChange={(e) => setProfilePhone(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditProfileOpen(false)}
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
                Guardar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={changePasswordOpen} onOpenChange={setChangePasswordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontWeight: 700 }}>Cambiar Contraseña</DialogTitle>
            <DialogDescription>
              Ingresa tu contraseña actual y elige una nueva contraseña segura.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="currentPassword">Contraseña Actual</Label>
              <Input
                id="currentPassword"
                type="password"
                placeholder="••••••••"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="newPassword">Nueva Contraseña</Label>
              <Input
                id="newPassword"
                type="password"
                placeholder="••••••••"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
              <p className="text-xs text-[#7D7D7D]" style={{ fontWeight: 400 }}>
                Mínimo 6 caracteres
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar Nueva Contraseña</Label>
              <Input
                id="confirmPassword"
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="bg-[#F7F7F7] border-0"
                required
              />
            </div>
            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setChangePasswordOpen(false);
                  setCurrentPassword("");
                  setNewPassword("");
                  setConfirmPassword("");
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
                <Lock className="w-4 h-4 mr-2" />
                Cambiar
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}