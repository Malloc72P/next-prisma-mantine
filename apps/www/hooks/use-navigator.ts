'use client';

import { PageLinkMap } from '@libs/link-map';
import { useRouter } from 'next-nprogress-bar';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

export const useNavigator = () => {
  const router = useRouter();
  const pathname = usePathname();

  return {
    moveTo: {
      auth: {
        login: () => router.push(PageLinkMap.auth.login()),
        signup: () => router.push(PageLinkMap.auth.signup()),
      },
      main: {},
      public: {
        landing: () => router.push(PageLinkMap.public.landing()),
      },
      external: {},
    },
  };
};
