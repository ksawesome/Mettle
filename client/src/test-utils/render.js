/**
 * Test Utilities for Client Testing
 *
 * Provides custom render functions, mock providers, and testing helpers
 * for React components using FSD architecture with React Query and Zustand
 */

import React from 'react';
import { render as rtlRender } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';

/**
 * Creates a new QueryClient instance for testing
 * Disables retries and logging to make tests faster and cleaner
 */
export const createTestQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        cacheTime: 0,
        staleTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
    logger: {
      log: () => {},
      warn: () => {},
      error: () => {},
    },
  });
};

/**
 * Custom render function that wraps components with necessary providers
 *
 * @param {React.ReactElement} ui - The React component to render
 * @param {Object} options - Render options including custom providers
 * @param {QueryClient} options.queryClient - Custom query client (optional)
 * @param {string} options.initialRoute - Initial route for MemoryRouter (optional)
 * @param {boolean} options.withRouter - Whether to wrap with router (default: true)
 * @returns Testing library render result
 *
 * @example
 * ```jsx
 * const { getByText } = render(<LoginForm />);
 * ```
 */
export const render = (
  ui,
  {
    queryClient = createTestQueryClient(),
    initialRoute = '/',
    withRouter = true,
    ...renderOptions
  } = {}
) => {
  const Wrapper = ({ children }) => {
    const RouterWrapper = withRouter
      ? initialRoute !== '/'
        ? MemoryRouter
        : BrowserRouter
      : React.Fragment;

    const routerProps =
      withRouter && initialRoute !== '/' ? { initialEntries: [initialRoute] } : {};

    return (
      <QueryClientProvider client={queryClient}>
        <RouterWrapper {...routerProps}>{children}</RouterWrapper>
      </QueryClientProvider>
    );
  };

  return {
    ...rtlRender(ui, { wrapper: Wrapper, ...renderOptions }),
    queryClient,
  };
};

/**
 * Re-export everything from React Testing Library
 */
export * from '@testing-library/react';
export { render as customRender };
