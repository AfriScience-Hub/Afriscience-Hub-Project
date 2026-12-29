'use client';

import { Ban, Flag, MoreVertical, Phone, Search, ShieldCheck, Trash2 } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';

interface ChatActionsMenuProps {
  blocked: boolean;
  onSearch: () => void;
  onCallUser: () => void;
  onReport: () => void;
  onToggleBlock: () => void;
  onDelete: () => void;
}

export default function ChatActionsMenu({
  blocked,
  onSearch,
  onCallUser,
  onReport,
  onToggleBlock,
  onDelete,
}: ChatActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-full p-2 text-neutral-gray-medium transition hover:bg-neutral-gray-light hover:text-neutral-black"
          aria-label="Message actions"
        >
          <MoreVertical className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onSelect={onSearch}>
          <Search className="h-4 w-4 text-brand-red-600" />
          Search
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onCallUser}>
          <Phone className="h-4 w-4 text-emerald-600" />
          Call user
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onReport}>
          <Flag className="h-4 w-4 text-amber-600" />
          Report
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={onToggleBlock}>
          {blocked ? (
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
          ) : (
            <Ban className="h-4 w-4 text-orange-600" />
          )}
          {blocked ? 'Unblock user' : 'Block'}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={onDelete}
          className="text-brand-red-600 focus:text-brand-red-700"
        >
          <Trash2 className="h-4 w-4" />
          Delete Message
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
