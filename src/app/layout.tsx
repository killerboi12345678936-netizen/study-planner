import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { FirebaseClientProvider } from '@/firebase/client-provider';
import { SidebarProvider } from '@/components/ui/sidebar';
import { DashboardStateProvider } from '@/hooks/use-dashboard-state.tsx';
import { DashboardHeader } from '@/components/dashboard-header';
import { AppSidebar } from '@/components/app-sidebar';

export const metadata: Metadata = {
  title: 'StudyDash',
  description: 'Your personal study companion',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <FirebaseClientProvider>
          <DashboardStateProvider>
            <SidebarProvider>
              <div className="flex min-h-screen w-full flex-col bg-muted/40">
                <AppSidebar />
                <div className="flex flex-col sm:gap-4 sm:py-4 md:pl-14">
                  <DashboardHeader />
                  {children}
                </div>
              </div>
            </SidebarProvider>
          </DashboardStateProvider>
        </FirebaseClientProvider>
        <Toaster />
      </body>
    </html>
  );
}
