import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Lock, Mail } from "lucide-react";
import { toast } from "sonner";

interface LoginScreenProps {
  onLogin: () => void;
  onGoToRegister: () => void;
}

export function LoginScreen({ onLogin, onGoToRegister }: LoginScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forgotPasswordOpen, setForgotPasswordOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email || !password) {
      toast.error("Por favor completa todos los campos");
      return;
    }

    toast.success("Sesión iniciada exitosamente");
    onLogin();
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!resetEmail) {
      toast.error("Por favor ingresa tu correo electrónico");
      return;
    }

    // Simulate sending reset email
    toast.success("Se ha enviado un enlace de recuperación a tu correo");
    setForgotPasswordOpen(false);
    setResetEmail("");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#4A47FF] to-[#7D7AFF] px-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontWeight: 700 }}>
            Reserva Pro
          </h1>
          <p className="text-white/80" style={{ fontWeight: 400 }}>
            Sistema de gestión de reservas
          </p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-lg shadow-2xl p-8">
          <h2 className="font-bold text-[#3A3A3A] mb-6" style={{ fontWeight: 700 }}>
            Iniciar Sesión
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#3A3A3A]">
                Correo electrónico
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="email"
                  type="email"
                  placeholder="tu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <Label htmlFor="password" className="text-[#3A3A3A]">
                  Contraseña
                </Label>
                <button
                  type="button"
                  onClick={() => setForgotPasswordOpen(true)}
                  className="text-sm text-[#4A47FF] hover:text-[#3A37EF] transition-colors"
                  style={{ fontWeight: 500 }}
                >
                  ¿Olvidaste tu contraseña?
                </button>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0 focus:ring-2 focus:ring-[#4A47FF]"
                  required
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-[#4A47FF] hover:bg-[#3A37EF] text-white shadow-lg"
              style={{ fontWeight: 500 }}
            >
              Ingresar
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={onGoToRegister}
              className="text-[#4A47FF] hover:text-[#3A37EF] transition-colors"
              style={{ fontWeight: 500 }}
            >
              ¿No tienes cuenta? Crear una
            </button>
          </div>
        </div>

        <p className="text-center text-white/60 mt-6 text-sm">
          © 2026 Reserva Pro. Todos los derechos reservados.
        </p>
      </div>

      {/* Forgot Password Dialog */}
      <Dialog open={forgotPasswordOpen} onOpenChange={setForgotPasswordOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle style={{ fontWeight: 700 }}>Recuperar Contraseña</DialogTitle>
            <DialogDescription>
              Ingresa tu correo electrónico y te enviaremos instrucciones para restablecer tu contraseña.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleForgotPassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="resetEmail">Correo electrónico</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#7D7D7D]" />
                <Input
                  id="resetEmail"
                  type="email"
                  placeholder="tu@email.com"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  className="pl-10 bg-[#F7F7F7] border-0"
                  required
                />
              </div>
            </div>
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setForgotPasswordOpen(false);
                  setResetEmail("");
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
                Enviar Enlace
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}