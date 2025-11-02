/**
 * Test Helper Functions
 *
 * Utility functions for common testing scenarios
 */

import { waitFor as rtlWaitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

/**
 * Creates a user event instance for simulating user interactions
 */
export const createUser = () => userEvent.setup();

/**
 * Waits for an element to appear or condition to be true
 * Re-exported from React Testing Library for convenience
 */
export { rtlWaitFor as waitFor };

/**
 * Waits for a specific number of milliseconds
 */
export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Finds an element by test ID
 */
export const getByTestId = (container, testId) => {
  return container.querySelector(`[data-testid="${testId}"]`);
};

/**
 * Simulates typing into an input field
 */
export const typeIntoInput = async (input, text) => {
  const user = createUser();
  await user.clear(input);
  await user.type(input, text);
};

/**
 * Simulates clicking a button
 */
export const clickButton = async (button) => {
  const user = createUser();
  await user.click(button);
};

/**
 * Waits for a query client mutation to complete
 */
export const waitForMutation = async (queryClient, mutationKey) => {
  await rtlWaitFor(() => {
    const state = queryClient.getMutationCache().find(mutationKey);
    return state?.state.status === 'success' || state?.state.status === 'error';
  });
};

/**
 * Waits for a query to finish loading
 */
export const waitForQuery = async (queryClient, queryKey) => {
  await rtlWaitFor(() => {
    const state = queryClient.getQueryState(queryKey);
    return state?.status === 'success' || state?.status === 'error';
  });
};

/**
 * Asserts that an element has a specific class
 */
export const hasClass = (element, className) => {
  return element.classList.contains(className);
};

/**
 * Triggers a form submission
 */
export const submitForm = async (form) => {
  const user = createUser();
  const submitButton = form.querySelector('[type="submit"]');
  if (submitButton) {
    await user.click(submitButton);
  } else {
    // If no submit button, trigger form submit event
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  }
};
