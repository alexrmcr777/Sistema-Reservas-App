import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Building2, Mail, MapPin, Phone, ArrowLeft, Upload, User } from "lucide-react";
import { toast } from "sonner";

interface RegisterScreenProps {
  onRegister: () => void;
  onGoToLogin: () => void;
}

export function RegisterScreen({ onRegister, onGoToLogin }: RegisterScreenProps) {
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [category, setCategory] = useState("");
  const [profileImage, setProfileImage] = useState<string>("");

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5000000) {
        toast.error("La imagen debe ser menor a 5MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!businessName || !email || !phone || !address || !category) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    toast.success("Negocio creado exitosamente");
    onRegister();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#4A47FF] to-[#7D7AFF] px-4 py-8">
      <div className="w-full max-w-md">
        {/* Back Button */}
        <button
          onClick={onGoToLogin}
          className="flex items-center gap-2 text-white mb-6 hover:opacity-80 transition-opacity"
          style={{ fontWeight: 500 }}
        >
          <ArrowLeft className="w-5 h-5" />
          Volver
        </button>

        {/* Register Card */}
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <h2 className="font-bold text-[#3A3A3A] mb-2" style={{ fontWeight: 700 }}>
            Crear Negocio
          </h2>
          <p className="text-[#7D7D7D] mb-6 text-sm" style={{ fontWeight: 400 }}>
            Completa los datos de tu negocio
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Profile Image Preview */}
            {profileImage && (
              <div className="flex justify-center mb-4">
                <div className="relative w-24 h-24 rounded-full overflow-hidden border-4 border-[#4A47FF] shadow-lg">
                  <img 
                    src={profileImage} 
                    alt="Preview" 
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="businessName" className="text-[#3A3A3A]">
                Nombre del negocio
              </Label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="businessName"
                  type="text"
                  placeholder="Mi Salón de Belleza"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#3A3A3A]">
                Correo electrónico
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="negocio@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-[#3A3A3A]">
                Teléfono
              </Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 234 567 8900"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="address" className="text-[#3A3A3A]">
                Dirección
              </Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="address"
                  type="text"
                  placeholder="Calle Principal 123"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-[#3A3A3A]">
                Rubro
              </Label>
              <Select value={category} onValueChange={setCategory} required>
                <SelectTrigger className="bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]">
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
              <Label htmlFor="profileImage" className="text-[#3A3A3A]">
                Imagen de perfil
              </Label>
              <div className="relative">
                <Upload className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="profileImage"
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#4A47FF] hover:bg-[#3A37EF] text-white shadow-lg mt-6"
              style={{ fontWeight: 500 }}
            >
              Crear Negocio
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}