import { PageLinkMap } from '@libs/link-map';
import LandingLayout from 'app/(landing)/landing-layout';
import { authOptions } from 'app/api/auth/[...nextauth]/auth-options';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { PropsWithChildren } from 'react';

export default async function Layout({ children }: PropsWithChildren) {
  const session = await getServerSession(authOptions);

  if (!session) {
    console.log('Session not found, redirecting to login');

    redirect(PageLinkMap.auth.login());
  }

  return <LandingLayout>{children}</LandingLayout>;
}
