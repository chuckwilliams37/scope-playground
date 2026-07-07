import './globals.css';
import { ClerkProvider } from '@clerk/nextjs';
import { AuthProvisioner } from '@/components/AuthProvisioner';
import { ConvexClientProvider } from '@/components/ConvexClientProvider';
import { ClientSafeProvider } from '@/hooks/useClientSafe';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Scope Playground',
  description: 'Visual tool for prioritizing features and estimating project effort',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <ConvexClientProvider>
            <ClientSafeProvider>
              <AuthProvisioner />
              {children}
            </ClientSafeProvider>
          </ConvexClientProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
