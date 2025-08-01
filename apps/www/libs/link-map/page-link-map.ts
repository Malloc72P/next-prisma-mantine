export const PageLinkMap = {
  auth: {
    login: (message?: string) => `/login${message ? `?m=${encodeURIComponent(message)}` : ''}`,
    signup: () => '/signup',
  },
  main: {},
  public: {
    landing: () => '/',
  },
} as const;
