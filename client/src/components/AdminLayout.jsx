import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  Mail,
  BarChart3,
  LogOut,
  Menu,
  X,
  ExternalLink
} from 'lucide-react';
import { BrandLogo } from './BrandLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from './Toast.jsx';

const NAV_ITEMS = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/recipients', label: 'Recipients', icon: Users },
  { to: '/admin/import', label: 'Bulk Import', icon: FileSpreadsheet },
  { to: '/admin/greetings', label: 'Greetings', icon: Mail },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 }
];

export function AdminLayout() {
  const { admin, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of NewsPercent Admin.');
    navigate('/admin/login');
  };

  const renderSidebarContent = () => (
    <div className="flex h-full flex-col bg-np-paper border-r border-np-rule">
      <div className="border-b border-np-rule px-6 py-6">
        <BrandLogo compact showTagline />
        <div className="mt-4 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.16em] text-np-muted">
          <span className="h-1.5 w-1.5 bg-np-yellow" />
          <span>Greeting Studio · 2027</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-5" aria-label="Admin navigation">
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                isActive
                  ? 'border-l-[3px] border-np-yellow bg-np-ivory text-np-black'
                  : 'border-l-[3px] border-transparent text-np-muted hover:bg-np-ivory/70 hover:text-np-charcoal'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-np-rule px-4 py-4">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="mb-3 flex items-center justify-between border border-np-rule bg-np-ivory px-3 py-2 text-xs font-semibold text-np-charcoal transition-colors hover:border-np-charcoal"
        >
          <span>View Public Site</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>

        <div className="flex items-center justify-between gap-2 pt-2">
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-np-black">{admin?.name || 'Admin'}</p>
            <p className="truncate text-[11px] text-np-muted">@{admin?.username}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 border border-np-rule px-2.5 py-1.5 text-xs font-semibold text-np-charcoal transition-colors hover:border-np-black hover:bg-np-black hover:text-white"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-np-ivory text-np-charcoal">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">{renderSidebarContent()}</aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-np-black/45"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <div className="relative z-50 w-72 max-w-[85vw]">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-4 p-2 text-np-charcoal"
              aria-label="Close navigation"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent()}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top bar for mobile / tablet */}
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-np-rule bg-np-paper px-4 py-3 lg:hidden">
          <BrandLogo compact showTagline={false} />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="inline-flex items-center gap-1.5 border border-np-rule px-3 py-2 text-xs font-bold uppercase tracking-wider text-np-charcoal"
            aria-label="Open menu"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-8 sm:py-9">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
