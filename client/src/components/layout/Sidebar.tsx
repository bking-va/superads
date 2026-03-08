import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Home, Sparkles, Settings, Plus, ChevronDown, ChevronRight,
  LayoutGrid, BarChart2, LineChart, Lock, Gift, BarChart3,
  TrendingUp
} from 'lucide-react';
import type { Board, ReportType } from '../../types';

interface SidebarProps {
  boards: Board[];
  plan: 'free' | 'professional';
}

function ReportIcon({ type }: { type: ReportType }) {
  if (type === 'gallery') return <LayoutGrid size={14} />;
  if (type === 'bar' || type === 'stacked_bar') return <BarChart2 size={14} />;
  if (type === 'line') return <LineChart size={14} />;
  if (type === 'area') return <TrendingUp size={14} />;
  return <BarChart3 size={14} />;
}

export function Sidebar({ boards, plan }: SidebarProps) {
  const location = useLocation();
  const [expandedBoards, setExpandedBoards] = useState<Set<string>>(new Set(boards.map(b => b.id)));

  const toggleBoard = (boardId: string) => {
    setExpandedBoards(prev => {
      const next = new Set(prev);
      if (next.has(boardId)) next.delete(boardId);
      else next.add(boardId);
      return next;
    });
  };

  const isActive = (path: string) => location.pathname === path;
  const navItemClass = (path: string) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
      isActive(path)
        ? 'bg-[#1a3a2a] text-white'
        : 'text-gray-700 hover:bg-gray-200'
    }`;

  return (
    <div className="flex flex-col h-full w-60 bg-[#f0efeb] border-r border-gray-200 flex-shrink-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 bg-[#1a3a2a] rounded-lg flex items-center justify-center">
            <Sparkles size={14} className="text-white" />
          </div>
          <span className="font-bold text-[#1a3a2a] text-lg">Vendasta Ads</span>
        </div>
        {/* Org selector */}
        <button className="flex items-center gap-2 w-full px-2 py-1.5 rounded-lg hover:bg-gray-200 transition-colors text-left">
          <div className="w-6 h-6 bg-gradient-to-br from-green-500 to-teal-600 rounded-md flex-shrink-0" />
          <span className="text-sm font-medium text-gray-800 truncate flex-1">Acme Marketing Co.</span>
          <ChevronDown size={14} className="text-gray-500 flex-shrink-0" />
        </button>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1 scrollbar-thin">
        {/* Main nav */}
        <Link to="/" className={navItemClass('/')}>
          <Home size={16} />
          <span>Home</span>
        </Link>
        <Link to="/research" className={`${navItemClass('/research')} justify-between`}>
          <div className="flex items-center gap-2.5">
            <Sparkles size={16} />
            <span>Vendasta AI</span>
          </div>
          <span className="text-[10px] font-bold bg-[#1a3a2a] text-white px-1.5 py-0.5 rounded-full">BETA</span>
        </Link>

        {/* Create new */}
        <div className="pt-2 pb-1">
          <Link
            to="/report/new"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#2d7a4f] hover:bg-green-50 transition-colors"
          >
            <Plus size={16} />
            <span>Create new</span>
          </Link>
        </div>

        {/* Boards section */}
        <div className="pt-2">
          <div className="flex items-center justify-between px-3 py-1 mb-1">
            <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Boards</span>
            <Link to="/board/new">
              <button className="text-gray-500 hover:text-gray-800 hover:bg-gray-200 p-0.5 rounded transition-colors">
                <Plus size={14} />
              </button>
            </Link>
          </div>

          {boards.map(board => (
            <div key={board.id}>
              <button
                onClick={() => toggleBoard(board.id)}
                className={`flex items-center gap-2 w-full px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  isActive(`/board/${board.id}`)
                    ? 'bg-[#1a3a2a] text-white'
                    : 'text-gray-700 hover:bg-gray-200'
                }`}
              >
                {expandedBoards.has(board.id) ? (
                  <ChevronDown size={14} className="flex-shrink-0 text-gray-400" />
                ) : (
                  <ChevronRight size={14} className="flex-shrink-0 text-gray-400" />
                )}
                <Link
                  to={`/board/${board.id}`}
                  className="flex-1 text-left font-medium truncate"
                  onClick={e => e.stopPropagation()}
                >
                  {board.name}
                </Link>
              </button>

              {expandedBoards.has(board.id) && (
                <div className="ml-4 mt-0.5 space-y-0.5">
                  {board.reports.map((report, idx) => {
                    const isLocked = plan === 'free' && idx > 0;
                    return (
                      <Link
                        key={report.id}
                        to={isLocked ? '#' : `/report/${report.id}`}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm transition-colors ${
                          isActive(`/report/${report.id}`)
                            ? 'bg-[#1a3a2a]/10 text-[#1a3a2a] font-medium'
                            : 'text-gray-600 hover:bg-gray-200'
                        } ${isLocked ? 'opacity-60' : ''}`}
                      >
                        <span className="text-gray-400 flex-shrink-0">
                          <ReportIcon type={report.reportType} />
                        </span>
                        <span className="truncate flex-1">{report.name}</span>
                        {isLocked && <Lock size={11} className="text-gray-400 flex-shrink-0" />}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Settings */}
        <div className="pt-2">
          <Link to="/settings" className={navItemClass('/settings')}>
            <Settings size={16} />
            <span>Settings</span>
          </Link>
          <button className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors w-full">
            <Gift size={16} />
            <span>Refer and earn</span>
          </button>
        </div>
      </div>

      {/* Upgrade CTA - free plan only */}
      {plan === 'free' && (
        <div className="p-3 border-t border-gray-200">
          <div className="bg-[#1a3a2a] text-white rounded-xl p-3">
            <p className="text-xs font-semibold mb-1">Try Professional for free</p>
            <p className="text-xs text-green-200 mb-2">Unlock AI insights, unlimited reports &amp; more</p>
            <button className="w-full bg-white text-[#1a3a2a] text-xs font-bold py-1.5 rounded-lg hover:bg-green-50 transition-colors">
              Start free trial
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
