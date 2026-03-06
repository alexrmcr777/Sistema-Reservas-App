import { ReactNode } from "react";
import { Home, Calendar, Users, Settings, FileText, Briefcase, LogOut, Menu, DollarSign } from "lucide-react";
import { Screen } from "../App";
import { Button } from "./ui/button";
import { useState } from "react";
import { useApp } from "../contexts/AppContext";

interface LayoutProps {
  children: ReactNode;
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  onLogout: () => void;
}

export function Layout({ children, currentScreen, onNavigate, onLogout }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { businessInfo } = useApp();

  const menuItems = [
    { id: "dashboard" as Screen, label: "Dashboard", icon: Home },
    { id: "agenda" as Screen, label: "Agenda", icon: Calendar },
    { id: "services" as Screen, label: "Servicios", icon: Briefcase },
    { id: "collaborators" as Screen, label: "Colaboradores", icon: Users },
    { id: "clients" as Screen, label: "Clientes", icon: Users },
    { id: "finances" as Screen, label: "Finanzas", icon: DollarSign },
    { id: "reports" as Screen, label: "Reportes", icon: FileText },
    { id: "settings" as Screen, label: "Configuración", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-[#F7F7F7]">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsSidebarOpen(!isSidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
      >
        <Menu className="w-6 h-6 text-[#4A47FF]" />
      </button>

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen bg-white shadow-lg z-40 transition-transform duration-300
          ${isSidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
          w-64
        `}
      >
        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            {businessInfo.profileImage ? (
              <img 
                src={businessInfo.profileImage} 
                alt="Logo"
                className="w-12 h-12 rounded-full object-cover border-2 border-[#4A47FF]"
              />
            ) : (
              <div className="w-12 h-12 rounded-full bg-[#4A47FF] flex items-center justify-center">
                <span className="text-white font-bold text-lg" style={{ fontWeight: 700 }}>
                  {businessInfo.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <div className="flex-1">
              <h1 className="font-bold text-[#4A47FF] text-sm" style={{ fontWeight: 700 }}>
                {businessInfo.name || "Reserva Pro"}
              </h1>
              <p className="text-xs text-[#7D7D7D]" style={{ fontWeight: 400 }}>Sistema de Gestión</p>
            </div>
          </div>
        </div>

        <nav className="px-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentScreen === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setIsSidebarOpen(false);
                }}
                className={`
                  w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                  ${isActive 
                    ? "bg-[#4A47FF] text-white shadow-md" 
                    : "text-[#7D7D7D] hover:bg-[#F7F7F7]"
                  }
                `}
                style={{ fontWeight: isActive ? 500 : 400 }}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="absolute bottom-6 left-4 right-4">
          <Button
            onClick={onLogout}
            variant="outline"
            className="w-full flex items-center gap-2 border-[#FF4747] text-[#FF4747] hover:bg-[#FF4747] hover:text-white"
          >
            <LogOut className="w-4 h-4" />
            Cerrar Sesión
          </Button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-30"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
}
