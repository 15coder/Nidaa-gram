import { useLocation, Link } from "wouter";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  UserCircle,
  Users,
  MessageSquare,
  CalendarClock,
  Settings,
  Bot,
  Code2,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "لوحة القيادة", icon: LayoutDashboard },
  { href: "/profile", label: "شخصيتي الرقمية", icon: UserCircle },
  { href: "/contacts", label: "جهات الاتصال", icon: Users },
  { href: "/logs", label: "سجل الردود", icon: MessageSquare },
  { href: "/daily-update", label: "حالتي اليوم", icon: CalendarClock },
  { href: "/settings", label: "الإعدادات", icon: Settings },
  { href: "/developer", label: "عن المطور", icon: Code2 },
];

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
}

export function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  const [location] = useLocation();

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-40 bg-background/70 backdrop-blur-sm lg:hidden",
          isOpen ? "block" : "hidden"
        )}
        onClick={() => setIsOpen(false)}
      />
      <aside
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-64 border-l border-border transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:w-64 flex flex-col",
          "bg-card/95 backdrop-blur-xl",
          isOpen ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Brand */}
        <div className="p-5 flex items-center gap-3 border-b border-border/60">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-sm">
            <Bot size={18} className="text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-none">نداء-غرام</h1>
            <p className="text-[11px] text-muted-foreground mt-0.5">مساعدك الرقمي الذكي</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const isActive =
              location === item.href || location.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground"
                )}
              >
                <item.icon size={17} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-border/60">
          <p className="text-[10px] text-muted-foreground text-center">
            نداء-غرام © {new Date().getFullYear()}
          </p>
        </div>
      </aside>
    </>
  );
}
