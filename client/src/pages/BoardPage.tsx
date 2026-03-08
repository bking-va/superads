import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Lock, BarChart2, LineChart, TrendingUp, LayoutGrid, BarChart3, Plus } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { boards, reports } from '../data/mockData';
import { organization } from '../data/mockData';
import { timeAgo } from '../utils';
import type { ReportType } from '../types';

function ReportTypeIcon({ type }: { type: ReportType }) {
  if (type === 'gallery') return <LayoutGrid size={16} />;
  if (type === 'bar' || type === 'stacked_bar') return <BarChart2 size={16} />;
  if (type === 'line') return <LineChart size={16} />;
  if (type === 'area') return <TrendingUp size={16} />;
  return <BarChart3 size={16} />;
}

export function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const board = boards.find(b => b.id === id) || boards[0];
  const boardReports = reports.filter(r => r.boardId === board?.id);

  const [isPublished, setIsPublished] = useState(board?.isPublished || false);

  if (!board) return <div className="p-6 text-gray-500">Board not found</div>;

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header
        breadcrumbs={[{ label: 'Home', path: '/' }, { label: board.name }]}
        updatedAt={board.createdAt}
        isPublished={isPublished}
        onPublishToggle={() => setIsPublished(v => !v)}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6 scrollbar-thin">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-gray-900">{board.name}</h1>
          {board.description && (
            <p className="text-sm text-gray-500 mt-1">{board.description}</p>
          )}
        </div>

        <div className="space-y-4">
          {boardReports.map((report, idx) => {
            const isLocked = organization.plan === 'free' && idx > 0;

            return (
              <div key={report.id} className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:border-gray-300 transition-colors">
                <div className="px-5 py-4 flex items-start gap-4">
                  {/* Icon */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    isLocked ? 'bg-gray-100 text-gray-400' : 'bg-green-50 text-[#2d7a4f]'
                  }`}>
                    <ReportTypeIcon type={report.reportType} />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-sm font-bold text-gray-900">{report.name}</h3>
                      {isLocked && (
                        <Lock size={13} className="text-gray-400" />
                      )}
                      {report.isPublished && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 bg-green-100 text-green-700 rounded-full">Published</span>
                      )}
                    </div>
                    {report.description && (
                      <p className="text-xs text-gray-500 mb-2">{report.description}</p>
                    )}
                    <p className="text-xs text-gray-400">Updated {timeAgo(report.updatedAt)}</p>
                  </div>

                  {/* Action */}
                  <div className="flex-shrink-0">
                    {isLocked ? (
                      <button className="px-3 py-1.5 text-xs font-semibold text-[#2d7a4f] border border-[#2d7a4f] rounded-lg hover:bg-green-50 transition-colors">
                        Unlock
                      </button>
                    ) : (
                      <Link
                        to={`/report/${report.id}`}
                        className="px-3 py-1.5 text-xs font-semibold bg-[#1a3a2a] text-white rounded-lg hover:bg-[#243d2e] transition-colors"
                      >
                        Open
                      </Link>
                    )}
                  </div>
                </div>

                {/* Preview area */}
                {!isLocked && (
                  <div className="mx-5 mb-4 h-24 bg-gray-50 rounded-xl border border-gray-100 flex items-center justify-center">
                    <div className="flex gap-1 items-end h-12 px-6">
                      {[60, 80, 45, 90, 70, 55, 85, 65, 40, 75].map((h, i) => (
                        <div
                          key={i}
                          className="w-5 rounded-t-sm bg-[#2d7a4f] opacity-60"
                          style={{ height: `${h}%` }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Add report card */}
          <Link
            to="/report/new"
            className="flex items-center gap-3 p-5 bg-white border-2 border-dashed border-gray-200 rounded-xl hover:border-[#2d7a4f] hover:bg-green-50 transition-all group"
          >
            <div className="w-10 h-10 bg-gray-100 group-hover:bg-green-100 rounded-xl flex items-center justify-center transition-colors">
              <Plus size={18} className="text-gray-400 group-hover:text-[#2d7a4f]" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-600 group-hover:text-[#2d7a4f]">Add a report</p>
              <p className="text-xs text-gray-400">Create a new analytics view for this board</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
