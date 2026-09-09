import type { ReactNode } from "react";
import {
  IconHome,
  IconFileText,
  IconBarChart,
  IconSettings,
  IconShield,
  IconX,
  IconPlus,
} from "../components/Icons";
import type { Page, User } from "../types";

interface SidebarProps {
  user: User | null;
  currentPage: Page;
  onNavigate: (page: Page) => void;
  onLogout: () => void;
  isOpen: boolean;   // controls mobile drawer
  onClose: () => void;
}

export function Sidebar({ user, currentPage, onNavigate, onLogout, isOpen, onClose }: SidebarProps) {
  const isAdmin = user?.role === "ADMIN";

  const NAV_ITEMS: { id: Page; label: string; icon: ReactNode; section: string; roles: string[] }[] = [
    { id: "dashboard",     label: "Dashboard",     icon: <IconHome size={16} />,     section: "Main",     roles: ["STUDENT", "ADMIN"] },
    { id: "complaints",    label: isAdmin ? "Complaints" : "My Complaints", icon: <IconFileText size={16} />, section: "Main", roles: ["STUDENT", "ADMIN"] },
    { id: "new-complaint", label: "New Complaint", icon: <IconPlus size={16} />,     section: "Main",     roles: ["STUDENT", "ADMIN"] },
    { id: "analytics",     label: "Analytics",     icon: <IconBarChart size={16} />, section: "Insights", roles: ["ADMIN"] },
    { id: "settings",      label: "Settings",      icon: <IconSettings size={16} />, section: "System",   roles: ["STUDENT", "ADMIN"] },
  ];

  const userRole = user?.role ?? "STUDENT";
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(userRole));

  const SECTIONS = visibleItems.reduce<{ name: string; items: typeof visibleItems }[]>(
    (acc, item) => {
      const existing = acc.find((s) => s.name === item.section);
      if (existing) {
        existing.items.push(item);
      } else {
        acc.push({ name: item.section, items: [item] });
      }
      return acc;
    },
    []
  );

  return (
    <aside
      className={`sidebar${isOpen ? " sidebar-open" : ""}`}
      aria-label="Primary navigation"
    >
      {/* Brand / Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon" aria-hidden="true">
          <IconShield size={17} />
        </div>
        <div className="sidebar-logo-text">
          <span className="sidebar-logo-title">SCMS</span>
          <span className="sidebar-logo-sub">Complaint Portal</span>
        </div>

        {/* Close button — mobile drawer */}
        <button
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close navigation"
          style={{
            marginLeft: "auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 28,
            height: 28,
            borderRadius: "var(--radius-md)",
            color: "var(--sidebar-text)",
            flexShrink: 0,
            background: "transparent",
            cursor: "pointer",
            border: "none",
          }}
        >
          <IconX size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav">
        {SECTIONS.map(({ name, items }) => (
          <div key={name}>
            <span className="nav-section-label">{name}</span>
            {items.map((item) => {
              const isActive = currentPage === item.id || (currentPage === "complaint-detail" && item.id === "complaints");
              return (
                <button
                  key={item.id}
                  id={`nav-${item.id}`}
                  className={`nav-item${isActive ? " active" : ""}`}
                  onClick={() => onNavigate(item.id)}
                  aria-current={isActive ? "page" : undefined}
                >
                  {item.icon}
                  {item.label}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Footer */}
      <div className="sidebar-footer">
        <div className="sidebar-user" style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div className="avatar" aria-hidden="true">
              {user?.name ? user.name.charAt(0).toUpperCase() : "U"}
            </div>
            <div className="sidebar-user-info">
              <span className="sidebar-user-name" style={{ fontWeight: 600, fontSize: "0.8125rem" }}>
                {user?.name ?? "Guest User"}
              </span>
              <span className="sidebar-user-role" style={{ fontSize: "0.75rem", opacity: 0.8 }}>
                {isAdmin ? "Administrator" : "Student"}
              </span>
            </div>
          </div>

          {user && (
            <button
              onClick={onLogout}
              title="Sign Out"
              style={{
                background: "transparent",
                border: "none",
                color: "var(--sidebar-text)",
                cursor: "pointer",
                padding: "0.25rem",
                opacity: 0.7,
                fontSize: "0.75rem",
              }}
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
