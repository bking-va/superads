import React, { useState } from 'react';
import { Users, Database, Settings, LayoutGrid, CreditCard, User, Plus, MoreHorizontal, RefreshCw, Check, X as XIcon } from 'lucide-react';
import { Header } from '../components/layout/Header';
import { PlatformLogo } from '../components/ui/PlatformLogo';
import { adAccounts, members, organization } from '../data/mockData';
import { timeAgo } from '../utils';
import type { Platform } from '../types';

type SettingsTab = 'members' | 'datasources' | 'breakdowns' | 'workspaces' | 'billing' | 'profile';

const TABS: { id: SettingsTab; label: string; icon: React.ComponentType<any> }[] = [
  { id: 'members', label: 'Members', icon: Users },
  { id: 'datasources', label: 'Data sources', icon: Database },
  { id: 'breakdowns', label: 'Custom breakdowns', icon: LayoutGrid },
  { id: 'workspaces', label: 'Workspaces', icon: Settings },
  { id: 'billing', label: 'Billing & Plan', icon: CreditCard },
  { id: 'profile', label: 'My Profile', icon: User },
];

const PLATFORMS: { platform: Platform; name: string; desc: string; beta?: boolean }[] = [
  { platform: 'meta', name: 'Meta (Facebook & Instagram)', desc: 'Connect your Meta Business Manager' },
  { platform: 'tiktok', name: 'TikTok Ads', desc: 'Connect your TikTok Ads account' },
  { platform: 'linkedin', name: 'LinkedIn Campaign Manager', desc: 'Connect your LinkedIn ad account' },
  { platform: 'google', name: 'Google Ads', desc: 'Connect your Google Ads account', beta: true },
];

function MembersTab() {
  const [inviteEmail, setInviteEmail] = useState('');
  const [showInvite, setShowInvite] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-bold text-gray-900">Team Members</h2>
          <p className="text-sm text-gray-500">{members.length} members in your organization</p>
        </div>
        <button
          onClick={() => setShowInvite(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#1a3a2a] text-white text-sm font-medium rounded-lg hover:bg-[#243d2e] transition-colors"
        >
          <Plus size={15} />
          Invite member
        </button>
      </div>

      {showInvite && (
        <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 mb-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Invite by email</p>
          <div className="flex gap-2">
            <input
              type="email"
              value={inviteEmail}
              onChange={e => setInviteEmail(e.target.value)}
              placeholder="colleague@company.com"
              className="flex-1 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#2d7a4f]"
            />
            <select className="px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button className="px-4 py-2 bg-[#1a3a2a] text-white text-sm font-medium rounded-lg hover:bg-[#243d2e] transition-colors">
              Send invite
            </button>
            <button onClick={() => setShowInvite(false)} className="p-2 text-gray-400 hover:text-gray-600">
              <XIcon size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2">
        {members.map(member => (
          <div key={member.id} className="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl">
            <div className="w-9 h-9 bg-gradient-to-br from-green-400 to-teal-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
              {member.name.charAt(0)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-800">{member.name}</p>
              <p className="text-xs text-gray-500">{member.email}</p>
            </div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              member.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
            }`}>
              {member.status}
            </span>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
              member.role === 'admin' ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
            }`}>
              {member.role}
            </span>
            <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors">
              <MoreHorizontal size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function DataSourcesTab() {
  return (
    <div>
      <div className="mb-5">
        <h2 className="text-base font-bold text-gray-900">Ad Accounts</h2>
        <p className="text-sm text-gray-500">Connect your advertising platforms to start syncing data</p>
      </div>

      <div className="space-y-3">
        {PLATFORMS.map(({ platform, name, desc, beta }) => {
          const connected = adAccounts.filter(a => a.platform === platform);
          return (
            <div key={platform} className="bg-white border border-gray-200 rounded-xl overflow-hidden">
              <div className="p-4 flex items-center gap-4">
                <PlatformLogo platform={platform} size={32} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-800">{name}</p>
                    {beta && (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-blue-100 text-blue-700 rounded-full">BETA</span>
                    )}
                  </div>
                  <p className="text-xs text-gray-500">{desc}</p>
                </div>
                <button className="flex items-center gap-1.5 px-3 py-1.5 bg-[#1a3a2a] text-white text-xs font-medium rounded-lg hover:bg-[#243d2e] transition-colors">
                  <Plus size={13} />
                  Add account
                </button>
              </div>

              {connected.length > 0 && (
                <div className="border-t border-gray-100">
                  {connected.map(acc => (
                    <div key={acc.id} className="px-4 py-3 flex items-center gap-4 bg-gray-50">
                      <div className="flex-1">
                        <p className="text-xs font-medium text-gray-700">{acc.accountName}</p>
                        <p className="text-[11px] text-gray-400">ID: {acc.externalAccountId} · Data since {new Date(acc.dataSinceDate).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-1.5 text-[11px] text-green-600 font-medium">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full" />
                        Synced {timeAgo(acc.lastSyncedAt)}
                      </div>
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                        <RefreshCw size={13} />
                      </button>
                      <button className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-lg transition-colors">
                        <MoreHorizontal size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function BillingTab() {
  return (
    <div>
      <h2 className="text-base font-bold text-gray-900 mb-5">Billing & Plan</h2>
      <div className="bg-gradient-to-br from-[#1a3a2a] to-[#2d5c3e] rounded-2xl p-6 text-white mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-sm text-green-200">Current Plan</p>
            <h3 className="text-2xl font-bold capitalize">{organization.plan}</h3>
          </div>
          <div className="text-right">
            <p className="text-sm text-green-200">Member since</p>
            <p className="font-medium">{new Date(organization.createdAt).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
          </div>
        </div>
        {organization.plan === 'professional' && (
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Reports', value: 'Unlimited' },
              { label: 'Workspaces', value: 'Unlimited' },
              { label: 'AI Features', value: 'Included' },
            ].map(f => (
              <div key={f.label} className="bg-white/10 rounded-xl p-3 text-center">
                <p className="text-lg font-bold">{f.value}</p>
                <p className="text-xs text-green-200">{f.label}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        {[
          { name: 'Free', price: '$0', features: ['1 report', '14-day date range', '3 ad accounts', 'Basic analytics'] },
          { name: 'Professional', price: '$99/mo', features: ['Unlimited reports', 'AI-powered insights', 'Custom breakdowns', '2-year date range', 'Export PDF/CSV', 'Priority support'], highlighted: true },
        ].map(plan => (
          <div key={plan.name} className={`border rounded-2xl p-5 ${plan.highlighted ? 'border-[#2d7a4f] bg-green-50' : 'border-gray-200 bg-white'}`}>
            <h4 className="font-bold text-gray-900 mb-1">{plan.name}</h4>
            <p className="text-2xl font-bold text-[#1a3a2a] mb-4">{plan.price}</p>
            <ul className="space-y-2">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-2 text-sm text-gray-700">
                  <Check size={14} className="text-green-600 flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <button className={`mt-4 w-full py-2 rounded-xl text-sm font-semibold transition-colors ${
              plan.highlighted
                ? 'bg-[#1a3a2a] text-white hover:bg-[#243d2e]'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}>
              {organization.plan === plan.name.toLowerCase() ? 'Current plan' : `Upgrade to ${plan.name}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('datasources');

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <Header breadcrumbs={[{ label: 'Settings' }]} showAI={false} />

      <div className="flex flex-1 overflow-hidden">
        {/* Settings sidebar */}
        <div className="w-52 flex-shrink-0 border-r border-gray-200 bg-white overflow-y-auto py-4 px-3">
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-2">Workspace</p>
          {TABS.slice(0, 3).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm font-medium mb-0.5 transition-colors ${
                activeTab === tab.id ? 'bg-[#1a3a2a] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
          <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wider px-2 mb-2 mt-4">Organization</p>
          {TABS.slice(3).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm font-medium mb-0.5 transition-colors ${
                activeTab === tab.id ? 'bg-[#1a3a2a] text-white' : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <tab.icon size={15} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Settings content */}
        <div className="flex-1 overflow-y-auto px-8 py-6 scrollbar-thin">
          {activeTab === 'members' && <MembersTab />}
          {activeTab === 'datasources' && <DataSourcesTab />}
          {activeTab === 'billing' && <BillingTab />}
          {(activeTab === 'breakdowns' || activeTab === 'workspaces' || activeTab === 'profile') && (
            <div className="flex flex-col items-center justify-center py-16 text-gray-400">
              <Settings size={40} className="mb-3 text-gray-300" />
              <p className="text-sm font-medium capitalize">{activeTab} settings</p>
              <p className="text-xs mt-1">This section is coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
