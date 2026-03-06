import { useState } from "react";
import { Toaster } from "./components/ui/sonner";
import { AppProvider } from "./contexts/AppContext";
import { LoginScreen } from "./components/LoginScreen";
import { RegisterScreen } from "./components/RegisterScreen";
import { DashboardScreen } from "./components/DashboardScreen";
import { AgendaScreen } from "./components/AgendaScreen";
import { CreateReservationScreen } from "./components/CreateReservationScreen";
import { ServicesScreen } from "./components/ServicesScreen";
import { CollaboratorsScreen } from "./components/CollaboratorsScreen";
import { ClientsScreen } from "./components/ClientsScreen";
import { FinancesScreen } from "./components/FinancesScreen";
import { ReportsScreen } from "./components/ReportsScreen";
import { SettingsScreen } from "./components/SettingsScreen";
import { PublicHomeScreen } from "./components/PublicHomeScreen";

export type Screen = 
  | "login" 
  | "register" 
  | "dashboard" 
  | "agenda" 
  | "create-reservation"
  | "services"
  | "collaborators"
  | "clients"
  | "finances"
  | "reports"
  | "settings"
  | "public-home";

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>("login");
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleLogin = () => {
    setIsLoggedIn(true);
    setCurrentScreen("dashboard");
  };

  const handleRegister = () => {
    setIsLoggedIn(true);
    setCurrentScreen("dashboard");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentScreen("login");
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case "login":
        return <LoginScreen onLogin={handleLogin} onGoToRegister={() => setCurrentScreen("register")} />;
      case "register":
        return <RegisterScreen onRegister={handleRegister} onGoToLogin={() => setCurrentScreen("login")} />;
      case "dashboard":
        return <DashboardScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "agenda":
        return <AgendaScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "create-reservation":
        return <CreateReservationScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "services":
        return <ServicesScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "collaborators":
        return <CollaboratorsScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "clients":
        return <ClientsScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "finances":
        return <FinancesScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "reports":
        return <ReportsScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "settings":
        return <SettingsScreen onNavigate={setCurrentScreen} onLogout={handleLogout} />;
      case "public-home":
        return <PublicHomeScreen onBack={() => setCurrentScreen("dashboard")} />;
      default:
        return <LoginScreen onLogin={handleLogin} onGoToRegister={() => setCurrentScreen("register")} />;
    }
  };

  return (
    <AppProvider>
      <div className="min-h-screen bg-background">
        {renderScreen()}
        <Toaster position="top-right" />
      </div>
    </AppProvider>
  );
}