'use client';

import { Plus } from 'lucide-react';
import { SIDEBAR_ITEMS, SidebarTab } from '../data';
import { cn } from '@/lib/utils';
import { Avatar } from '@/app/components/Avatar';

interface SidebarProps {
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  user: { name: string; email: string; avatar?: string };
  completion: { pct: number; checks: { label: string; done: boolean }[] };
  unreadCount: number;
  reviewMandateCount: number;
  isSidebarOpen: boolean;
}

export default function Sidebar({
  activeTab, onTabChange, user, completion, unreadCount, reviewMandateCount, isSidebarOpen,
}: SidebarProps) {
  return (
    <aside className={cn("w-full lg:w-64 flex-shrink-0", !isSidebarOpen && "hidden lg:block")}>
      <div className="rounded-xl border border-neutral-gray-light bg-white shadow-sm overflow-hidden">
        <div className="p-5 border-b border-neutral-gray-light bg-gradient-to-br from-brand-navy-900 to-brand-navy-800">
          <div className="flex items-center gap-3">
            <Avatar src={user.avatar} name={user.name} size="lg" className="ring-white/40" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-white/60 truncate">{user.email}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-[10px] font-bold text-white/70 uppercase tracking-wider">Profile Completion</span>
            <span className="text-[11px] font-bold text-white">{completion.pct}%</span>
          </div>
        </div>

        <nav className="p-2">
          {SIDEBAR_ITEMS.map(item => (
            <button
              key={item.key}
              onClick={() => onTabChange(item.key)}
              className={cn(
                "w-full flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                activeTab === item.key
                  ? "bg-brand-red-50 text-brand-red-600"
                  : "text-neutral-gray-dark hover:bg-neutral-bg-light hover:text-brand-navy-900"
              )}
            >
              <item.icon className="h-4 w-4 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.key === 'notifications' && unreadCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-navy-900 px-1.5 text-[10px] font-bold text-white">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
              {item.key === 'reviews' && reviewMandateCount > 0 && (
                <span className="ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-500 px-1.5 text-[10px] font-bold text-white">
                  {reviewMandateCount}
                </span>
              )}
              {item.key === 'upload' && (
                <Plus className="ml-auto h-3.5 w-3.5 text-brand-red-600" />
              )}
            </button>
          ))}
        </nav>
      </div>
    </aside>
  );
}
