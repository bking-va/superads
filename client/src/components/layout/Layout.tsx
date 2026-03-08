import React from 'react';
import { Sidebar } from './Sidebar';
import { boards, organization } from '../../data/mockData';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden bg-[#f9f8f4]">
      <Sidebar boards={boards} plan={organization.plan} />
      <main className="flex-1 overflow-hidden flex flex-col">
        {children}
      </main>
    </div>
  );
}
