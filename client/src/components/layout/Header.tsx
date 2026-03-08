import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Clock, Sparkles, MoreHorizontal, Eye, EyeOff, Download, Trash2, Copy, MoveRight, Pencil } from 'lucide-react';
import { timeAgo } from '../../utils';

interface BreadcrumbItem {
  label: string;
  path?: string;
}

interface HeaderProps {
  breadcrumbs: BreadcrumbItem[];
  updatedAt?: string;
  isPublished?: boolean;
  onPublishToggle?: () => void;
  onAskAI?: () => void;
  showAI?: boolean;
}

export function Header({ breadcrumbs, updatedAt, isPublished, onPublishToggle, onAskAI, showAI = true }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="h-12 bg-white border-b border-gray-200 flex items-center px-4 gap-4 flex-shrink-0">
      {/* Breadcrumb */}
      <div className="flex items-center gap-1 flex-1 min-w-0">
        {breadcrumbs.map((item, i) => (
          <React.Fragment key={i}>
            {i > 0 && <ChevronRight size={14} className="text-gray-400 flex-shrink-0" />}
            {item.path ? (
              <Link to={item.path} className="text-sm text-gray-500 hover:text-gray-800 truncate">
                {item.label}
              </Link>
            ) : (
              <span className="text-sm font-medium text-gray-800 truncate">{item.label}</span>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {updatedAt && (
          <div className="flex items-center gap-1 text-xs text-gray-400">
            <Clock size={12} />
            <span>Edited {timeAgo(updatedAt)}</span>
          </div>
        )}

        {isPublished !== undefined && (
          <button
            onClick={onPublishToggle}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              isPublished
                ? 'bg-green-100 text-green-700 hover:bg-green-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {isPublished ? <Eye size={12} /> : <EyeOff size={12} />}
            {isPublished ? 'Published' : 'Unpublished'}
          </button>
        )}

        {showAI && (
          <button
            onClick={onAskAI}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1a3a2a] text-white text-xs font-medium rounded-lg hover:bg-[#243d2e] transition-colors"
          >
            <Sparkles size={13} />
            Ask AI
          </button>
        )}

        {/* Three-dot menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-500"
          >
            <MoreHorizontal size={16} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-20 min-w-48 py-1">
                {[
                  { icon: MoveRight, label: 'Move to...' },
                  { icon: Pencil, label: 'Rename' },
                  { icon: Copy, label: 'Duplicate' },
                  { icon: Download, label: 'Export PDF' },
                  { icon: Download, label: 'Export CSV' },
                  { divider: true },
                  { icon: Trash2, label: 'Delete', danger: true },
                ].map((item, i) =>
                  'divider' in item ? (
                    <div key={i} className="my-1 border-t border-gray-100" />
                  ) : (
                    <button
                      key={i}
                      className={`flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-gray-50 ${
                        item.danger ? 'text-red-600' : 'text-gray-700'
                      }`}
                    >
                      {item.icon && <item.icon size={14} />}
                      {item.label}
                    </button>
                  )
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
