import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Authentication Flow
 * Tests new architecture endpoints: /signup (201), /login (200), error handling (401, 409)
 */

test.describe('Authentication Flow', () => {
  const testEmail = `auth_test_${Date.now()}@example.com`;
  const testPassword = 'TestPassword123!';

  test('should signup with valid credentials (201 Created)', async ({ page }) => {
    await page.goto('/register');

    // Fill signup form
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    // Select student designation
    const studentRadio = page.locator('input[value="student"]');
    if (await studentRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
      await studentRadio.click();
    }

    // Submit form
    await page.click('button[type="submit"]');

    // Should redirect to home after successful signup
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

    // Verify authenticated state
    await expect(page.locator('button:has-text("Logout")')).toBeVisible({ timeout: 5000 });
  });

  test('should login with correct credentials (200 OK)', async ({ page }) => {
    // First create a user
    await page.goto('/register');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    const studentRadio = page.locator('input[value="student"]');
    if (await studentRadio.isVisible().catch(() => false)) {
      await studentRadio.click();
    }
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

    // Logout
    await page.click('button:has-text("Logout")');
    await page.waitForURL(/.*login/, { timeout: 5000 });

    // Login
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.click('button[type="submit"]');

    // Should redirect to home
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });
    await expect(page.locator('button:has-text("Logout")')).toBeVisible();
  });

  test('should reject invalid credentials (401 Unauthorized)', async ({ page }) => {
    await page.goto('/login');

    await page.fill('input[name="email"]', 'invalid@example.com');
    await page.fill('input[name="password"]', 'WrongPassword');
    await page.click('button[type="submit"]');

    // Should show error message
    await page.waitForTimeout(2000);
    const errorMessage = page.locator(
      'text=/invalid|incorrect|unauthorized|error/i, [role="alert"]'
    );
    await expect(errorMessage).toBeVisible({ timeout: 5000 });

    // Should stay on login page
    await expect(page).toHaveURL('/login');
  });

  test('should reject duplicate email (409 Conflict)', async ({ page }) => {
    // First signup
    await page.goto('/register');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    const studentRadio = page.locator('input[value="student"]');
    if (await studentRadio.isVisible().catch(() => false)) {
      await studentRadio.click();
    }
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

    // Logout
    await page.click('button:has-text("Logout")');
    await page.waitForURL(/.*login/, { timeout: 5000 });

    // Try signup again with same email
    await page.goto('/register');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    if (await studentRadio.isVisible().catch(() => false)) {
      await studentRadio.click();
    }
    await page.click('button[type="submit"]');

    // Should show error
    await page.waitForTimeout(2000);
    const errorMessage = page.locator('text=/already exists|duplicate|conflict/i, [role="alert"]');
    await expect(errorMessage).toBeVisible({ timeout: 5000 });

    // Should stay on register page
    await expect(page).toHaveURL('/register');
  });

  test('should validate required fields', async ({ page }) => {
    await page.goto('/register');

    // Try to submit without filling fields
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1000);

    // Should show validation errors
    const validationError = page.locator('text=/required|fill|enter/i, [class*="error"]');
    const isStillOnPage = page.url().includes('register');

    expect(
      (await validationError.isVisible({ timeout: 3000 }).catch(() => false)) || isStillOnPage
    ).toBeTruthy();
  });

  test('should maintain session after page reload', async ({ page }) => {
    // Login
    await page.goto('/register');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    const studentRadio = page.locator('input[value="student"]');
    if (await studentRadio.isVisible().catch(() => false)) {
      await studentRadio.click();
    }
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

    // Reload page
    await page.reload();
    await page.waitForTimeout(2000);

    // Should still be authenticated (token in localStorage)
    await expect(page.locator('button:has-text("Logout")')).toBeVisible({ timeout: 5000 });
  });

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.goto('/register');
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);

    const studentRadio = page.locator('input[value="student"]');
    if (await studentRadio.isVisible().catch(() => false)) {
      await studentRadio.click();
    }
    await page.click('button[type="submit"]');
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

    // Logout
    await page.click('button:has-text("Logout")');

    // Should redirect to login
    await page.waitForURL(/.*login/, { timeout: 5000 });

    // Should not be able to access protected routes
    await page.goto('/');
    await page.waitForTimeout(2000);
    await expect(page).toHaveURL(/.*\/(login)?$/);
  });
});
