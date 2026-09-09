import { useState } from "react";
import { Sidebar } from "./layouts/Sidebar";
import { TopHeader } from "./layouts/TopHeader";
import { DashboardPage } from "./pages/DashboardPage";
import { ComplaintsPage } from "./pages/ComplaintsPage";
import { NewComplaintPage } from "./pages/NewComplaintPage";
import { ComplaintDetailPage } from "./pages/ComplaintDetailPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { SettingsPage } from "./pages/SettingsPage";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { useAuth } from "./hooks/useAuth";
import { useTheme } from "./hooks/useTheme";
import type { Page } from "./types";

function App() {
  const { user, isAuthenticated, isLoading, login, register, logout } = useAuth();
  const [currentPage, setCurrentPage] = useState<Page>("dashboard");
  const [selectedComplaintId, setSelectedComplaintId] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { theme, setTheme, cycleTheme } = useTheme();

  function handleNavigate(page: Page) {
    // Restrict analytics for non-admin users
    if (page === "analytics" && user?.role !== "ADMIN") {
      setCurrentPage("dashboard");
      return;
    }
    setCurrentPage(page);
    setSidebarOpen(false);
  }

  function handleSelectComplaint(id: number) {
    setSelectedComplaintId(id);
    setCurrentPage("complaint-detail");
    setSidebarOpen(false);
  }

  function handleLogout() {
    logout();
    setCurrentPage("login");
  }

  if (isLoading) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--color-bg)", color: "var(--color-text)" }}>
        <div style={{ textAlign: "center" }}>
          <div className="skeleton-loader" style={{ width: "60px", height: "60px", borderRadius: "50%", margin: "0 auto 1rem" }} />
          <p style={{ fontSize: "0.875rem", color: "var(--color-text-muted)" }}>Loading application session...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div style={{ minHeight: "100vh", background: "var(--color-bg)", color: "var(--color-text)" }}>
        <TopHeader
          user={null}
          currentPage={currentPage === "register" ? "register" : "login"}
          theme={theme}
          onThemeToggle={cycleTheme}
          onMenuClick={() => {}}
          onLogout={() => {}}
        />
        {currentPage === "register" ? (
          <RegisterPage onRegister={register} onNavigate={handleNavigate} />
        ) : (
          <LoginPage onLogin={login} onNavigate={handleNavigate} />
        )}
      </div>
    );
  }

  function renderPage() {
    switch (currentPage) {
      case "dashboard":
        return (
          <DashboardPage
            user={user}
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        );
      case "complaints":
        return (
          <ComplaintsPage
            user={user}
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        );
      case "new-complaint":
        return (
          <NewComplaintPage
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        );
      case "complaint-detail":
        return selectedComplaintId ? (
          <ComplaintDetailPage
            user={user}
            complaintId={selectedComplaintId}
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        ) : (
          <ComplaintsPage
            user={user}
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        );
      case "analytics":
        return user?.role === "ADMIN" ? (
          <AnalyticsPage />
        ) : (
          <DashboardPage
            user={user}
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        );
      case "settings":
        return <SettingsPage user={user} theme={theme} onThemeChange={setTheme} onLogout={handleLogout} />;
      default:
        return (
          <DashboardPage
            user={user}
            onNavigate={handleNavigate}
            onSelectComplaint={handleSelectComplaint}
          />
        );
    }
  }

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <div className="app-shell">
        <Sidebar
          user={user}
          currentPage={currentPage}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
        />

        <div className="main-area">
          <TopHeader
            user={user}
            currentPage={currentPage}
            theme={theme}
            onThemeToggle={cycleTheme}
            onMenuClick={() => setSidebarOpen(true)}
            onLogout={handleLogout}
          />

          <main className="page-content" id="main-content" role="main">
            {renderPage()}
          </main>
        </div>
      </div>
    </>
  );
}

export default App;
