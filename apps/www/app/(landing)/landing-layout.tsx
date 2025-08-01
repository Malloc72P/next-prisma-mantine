'use client';

import { useNavbarStore } from '@libs/store/navbar-store/navbar-provider';
import { NavbarProps } from '@libs/store/navbar-store';
import { AppShell, Box } from '@mantine/core';
import { PropsWithChildren } from 'react';

export interface LandingLayoutProps extends PropsWithChildren {}

import { createContext } from 'react';

export const navbarContext = createContext<NavbarProps | null>(null);

export default function LandingLayout({ children }: LandingLayoutProps) {
  const opened = useNavbarStore((s) => s.opened);
  const toggle = useNavbarStore((s) => s.toggle);

  return (
    <AppShell
      navbar={{ width: 300, breakpoint: 'sm', collapsed: { desktop: !opened, mobile: !opened } }}
    >
      <AppShell.Navbar>
        <Box>Header</Box>
      </AppShell.Navbar>

      <AppShell.Main>{children}</AppShell.Main>
    </AppShell>
  );
}
