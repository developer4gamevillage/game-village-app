import React, { useState, useEffect } from "react";
import { AppProvider, useApp } from "./context/AppContext";
import { UnifiedLoginScreen } from "./components/auth/UnifiedLoginScreen";
import { DatabaseSetupScreen } from "./components/setup/DatabaseSetupScreen";
import { BottomNav } from "./components/layout/BottomNav";
import { SuperAdminBottomNav } from "./components/layout/SuperAdminBottomNav";
import { StaffDashboard } from "./components/staff/StaffDashboard";
import { NewBooking } from "./components/staff/NewBooking";
import { QuickStart } from "./components/staff/QuickStart";
import { AddExpense } from "./components/staff/AddExpense";
import { BookingList } from "./components/staff/BookingList";
import { ExpenseList } from "./components/staff/ExpenseList";
import { Settings as StaffSettings } from "./components/staff/Settings";
import { GameBookingDetail } from "./components/staff/GameBookingDetail";
import { EditBooking } from "./components/staff/EditBooking";
import { StaffRevenueDetail } from "./components/staff/StaffRevenueDetail";
import { StaffExpenseDetail } from "./components/staff/StaffExpenseDetail";
import { ActiveGames } from "./components/staff/ActiveGames";
import { StopBooking } from "./components/staff/StopBooking";
import { ExpenseDiagnostic } from "./components/staff/ExpenseDiagnostic";
import { DailyReport } from "./components/staff/DailyReport";
import { AdminDashboard } from "./components/admin/AdminDashboard";
import { ManageGames } from "./components/admin/ManageGames";
import { Reports } from "./components/admin/Reports";
import { Settings } from "./components/admin/Settings";
import { StaffAccounts } from "./components/admin/StaffAccounts";
import { EditHistory } from "./components/admin/EditHistory";
import { AdminRevenueDetail } from "./components/admin/AdminRevenueDetail";
import { AdminExpenseDetail } from "./components/admin/AdminExpenseDetail";
import { AdminGameBookingDetail } from "./components/admin/AdminGameBookingDetail";
import { SuperAdminDashboard } from "./components/super-admin/SuperAdminDashboard";
import { SportsCenterManagement } from "./components/super-admin/SportsCenterManagement";
import { Subscriptions } from "./components/super-admin/Subscriptions";
import { GlobalReports } from "./components/super-admin/GlobalReports";
import { SuperAdminSettings } from "./components/super-admin/SuperAdminSettings";
import { InstallPrompt } from "./components/shared/InstallPrompt";
import { OfflineIndicator } from "./components/shared/OfflineIndicator";
import { Toaster } from "./components/ui/sonner";
import { registerServiceWorker } from "./utils/pwa";
import type { Booking } from "./context/AppContext";

function AppContent() {
  const {
    currentUser,
    setCurrentUser,
    tenantId,
    setTenantId,
    loading,
    dbError,
    expenses,
  } = useApp();
  const [activeScreen, setActiveScreen] = useState("home");
  const [selectedGameId, setSelectedGameId] = useState<
    string | null
  >(null);
  const [editingBooking, setEditingBooking] =
    useState<Booking | null>(null);
  const [superAdminTab, setSuperAdminTab] = useState<
    | "dashboard"
    | "centers"
    | "subscriptions"
    | "reports"
    | "settings"
  >("dashboard");

  // Handle screen routing when user logs in or tenant changes
  React.useEffect(() => {
    if (!currentUser) {
      // No user logged in - stay on login
      return;
    }

    // Super Admin (platform-wide)
    if (
      currentUser.role === "super_admin" &&
      tenantId === "super_admin"
    ) {
      console.log("🔵 Routing to Super Admin Dashboard");
      setActiveScreen("super-admin");
      setSuperAdminTab("dashboard");
    }
    // Admin (sports center)
    else if (
      currentUser.role === "super_admin" &&
      tenantId &&
      tenantId !== "super_admin"
    ) {
      console.log("🟢 Routing to Admin Dashboard");
      setActiveScreen("dashboard");
    }
    // Staff
    else if (currentUser.role === "staff") {
      console.log("🟡 Routing to Staff Dashboard");
      setActiveScreen("home");
    }
  }, [currentUser, tenantId]);

  const handleLogout = () => {
    setCurrentUser(null);
    setTenantId(null);
    setActiveScreen("home");
    setSuperAdminTab("dashboard");
  };

  const handleLogin = () => {
    // Screen routing is now handled by useEffect above
    // This is just a callback placeholder
  };

  const handleNavigate = (screen: string, data?: any) => {
    setActiveScreen(screen);
    if (data?.gameId) {
      setSelectedGameId(data.gameId);
    }
  };

  // Show database setup screen if tables are not created
  if (dbError === "DATABASE_NOT_SETUP") {
    console.log(
      "🔧 Rendering DatabaseSetupScreen - dbError:",
      dbError,
    );
    return <DatabaseSetupScreen />;
  }

  // Show error screen for unknown errors
  if (dbError === "UNKNOWN_ERROR") {
    return (
      <div
        className="min-h-screen flex items-center justify-center p-4"
        style={{ backgroundColor: "#F1F5F9" }}
      >
        <div
          className="max-w-md w-full p-6 rounded-lg text-center"
          style={{ backgroundColor: "#FEE2E2" }}
        >
          <h2
            className="text-xl mb-4"
            style={{ color: "#991B1B" }}
          >
            Database Error
          </h2>
          <p className="mb-4" style={{ color: "#7F1D1D" }}>
            An unexpected database error occurred. Please check
            the console for details.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 rounded"
            style={{
              backgroundColor: "#DC2626",
              color: "white",
            }}
          >
            Reload App
          </button>
        </div>
      </div>
    );
  }

  // Show loading screen while fetching initial data
  if (loading) {
    console.log("⏳ Loading - showing loading screen");
    return (
      <div
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: "#F1F5F9" }}
      >
        <div className="text-center">
          <div
            className="inline-flex items-center justify-center w-20 h-20 rounded-full mb-4"
            style={{ backgroundColor: "#21A6C3" }}
          >
            <span className="text-4xl">⚽</span>
          </div>
          <p className="text-lg" style={{ color: "#64748B" }}>
            Loading...
          </p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <UnifiedLoginScreen onLogin={handleLogin} />;
  }

  // If editing a booking from game detail, show edit screen
  if (editingBooking) {
    return (
      <EditBooking
        booking={editingBooking}
        onBack={() => setEditingBooking(null)}
      />
    );
  }

  const isSuperAdmin =
    currentUser.role === "super_admin" &&
    tenantId === "super_admin";
  const isAdmin =
    currentUser.role === "super_admin" &&
    tenantId !== "super_admin";

  // Debug logging
  console.log("📍 App State:", {
    currentUserRole: currentUser.role,
    tenantId,
    isSuperAdmin,
    isAdmin,
    activeScreen,
    superAdminTab,
  });

  // Render different screens based on activeScreen state
  const renderScreen = () => {
    console.log(
      "🎬 Rendering screen - isSuperAdmin:",
      isSuperAdmin,
      "activeScreen:",
      activeScreen,
    );

    // Super Admin (multi-tenant management)
    if (isSuperAdmin) {
      console.log("👑 Rendering Super Admin Dashboard");
      switch (superAdminTab) {
        case "dashboard":
          return (
            <SuperAdminDashboard onLogout={handleLogout} />
          );
        case "centers":
          return (
            <SportsCenterManagement onLogout={handleLogout} />
          );
        case "subscriptions":
          return <Subscriptions onLogout={handleLogout} />;
        case "reports":
          return <GlobalReports onLogout={handleLogout} />;
        case "settings":
          return <SuperAdminSettings onLogout={handleLogout} />;
        default:
          return (
            <SuperAdminDashboard onLogout={handleLogout} />
          );
      }
    }

    if (isAdmin) {
      // Admin screens - Now uses same screens as Staff + Settings
      switch (activeScreen) {
        case "home":
          return (
            <AdminDashboard
              key={`dashboard-${expenses.length}`}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );
        case "quick-start":
          return (
            <QuickStart
              onBack={() => setActiveScreen("home")}
              onStarted={() => setActiveScreen("bookings")}
            />
          );
        case "post-game-entry":
          return (
            <NewBooking
              onBack={() => setActiveScreen("home")}
            />
          );
        case "add-expense":
          return (
            <AddExpense
              onBack={() => setActiveScreen("home")}
            />
          );
        case "bookings":
          return (
            <BookingList
              onBack={() => setActiveScreen("home")}
              onNavigate={handleNavigate}
            />
          );
        case "expenses":
          return (
            <ExpenseList
              onBack={() => setActiveScreen("home")}
            />
          );
        case "revenue-detail":
          return (
            <StaffRevenueDetail
              onBack={() => setActiveScreen("home")}
            />
          );
        case "expense-detail":
          return (
            <StaffExpenseDetail
              onBack={() => setActiveScreen("home")}
            />
          );
        case "game-detail":
          return selectedGameId ? (
            <GameBookingDetail
              gameId={selectedGameId}
              onBack={() => setActiveScreen("home")}
              onEditBooking={(booking) =>
                setEditingBooking(booking)
              }
            />
          ) : (
            <AdminDashboard
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );
        case "active-games":
          return (
            <ActiveGames
              onBack={() => setActiveScreen("home")}
            />
          );
        case "daily-report":
          return (
            <DailyReport
              onBack={() => setActiveScreen("home")}
            />
          );
        case "settings":
          return (
            <Settings
              onLogout={handleLogout}
              onNavigate={setActiveScreen}
            />
          );
        default:
          return (
            <AdminDashboard
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );
      }
    } else {
      // Staff screens
      switch (activeScreen) {
        case "home":
          // Use expenses length as key to force re-mount when expenses change
          return (
            <StaffDashboard
              key={`dashboard-${expenses.length}`}
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );
        case "quick-start":
          return (
            <QuickStart
              onBack={() => setActiveScreen("home")}
              onStarted={() => setActiveScreen("bookings")}
            />
          );
        case "post-game-entry":
          return (
            <NewBooking
              onBack={() => setActiveScreen("home")}
            />
          );
        case "add-expense":
          return (
            <AddExpense
              onBack={() => setActiveScreen("home")}
            />
          );
        case "bookings":
          return (
            <BookingList
              onBack={() => setActiveScreen("home")}
              onNavigate={handleNavigate}
            />
          );
        case "expenses":
          return (
            <ExpenseList
              onBack={() => setActiveScreen("home")}
            />
          );
        case "settings":
          return <StaffSettings onLogout={handleLogout} onNavigate={handleNavigate} />;
        case "revenue-detail":
          return (
            <StaffRevenueDetail
              onBack={() => setActiveScreen("home")}
            />
          );
        case "expense-detail":
          return (
            <StaffExpenseDetail
              onBack={() => setActiveScreen("home")}
            />
          );
        case "game-detail":
          return selectedGameId ? (
            <GameBookingDetail
              gameId={selectedGameId}
              onBack={() => setActiveScreen("home")}
              onEditBooking={(booking) =>
                setEditingBooking(booking)
              }
            />
          ) : (
            <StaffDashboard
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );
        case "active-games":
          return (
            <ActiveGames
              onBack={() => setActiveScreen("home")}
            />
          );
        case "daily-report":
          return (
            <DailyReport
              onBack={() => setActiveScreen("home")}
            />
          );
        case "expense-diagnostic":
          return <ExpenseDiagnostic />;
        default:
          return (
            <StaffDashboard
              onNavigate={handleNavigate}
              onLogout={handleLogout}
            />
          );
      }
    }
  };

  // Super Admin uses full-width desktop layout
  if (isSuperAdmin) {
    console.log("🖥️ Rendering Super Admin full-width layout");
    return (
      <div
        className="min-h-screen"
        style={{ backgroundColor: "#F1F5F9" }}
      >
        {renderScreen()}
        <SuperAdminBottomNav
          currentTab={superAdminTab}
          onTabChange={setSuperAdminTab}
        />
      </div>
    );
  }

  // Regular Admin and Staff use mobile layout
  console.log("📱 Rendering mobile layout for Admin/Staff");
  return (
    <div
      className="min-h-screen"
      style={{ backgroundColor: "#E5E7EB" }}
    >
      <div className="max-w-md mx-auto bg-white min-h-screen relative shadow-xl">
        {renderScreen()}
        <BottomNav
          activeTab={activeScreen}
          onTabChange={setActiveScreen}
        />
      </div>
    </div>
  );
}

export default function App() {
  useEffect(() => {
    // Register service worker for PWA functionality (only in production/non-iframe environments)
    const isInIframe = window.self !== window.top;
    const isLocalhost = window.location.hostname === 'localhost';
    const isPreview = window.location.hostname.includes('figma') || window.location.hostname.includes('preview');
    
    if (isInIframe || isPreview) {
      console.log(
        '%c[PWA] Running in preview/iframe environment - PWA features disabled',
        'color: #F9B233; font-weight: bold;'
      );
      console.log(
        '%cThis is normal! PWA features will work when deployed to production.',
        'color: #64748B;'
      );
      return;
    }

    if (!isLocalhost) {
      registerServiceWorker().catch(err => {
        console.log('[App] PWA features not available:', err.message);
      });
    }
  }, []);

  return (
    <AppProvider>
      <AppContent />
      <InstallPrompt />
      <OfflineIndicator />
      <Toaster position="top-center" />
    </AppProvider>
  );
}