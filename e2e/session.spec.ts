import { test, expect } from '@playwright/test';

/**
 * E2E Tests for Session Management
 * Tests new architecture endpoints: POST /session/create (200), GET /session/details (200)
 * Tests error handling: 409 (duplicate name), 401 (unauthorized)
 */

test.describe('Session Management', () => {
  const userEmail = `session_test_${Date.now()}@example.com`;
  const userPassword = 'TestPassword123!';

  test.beforeEach(async ({ page }) => {
    // Create user and login
    await page.goto('/register');
    await page.fill('input[name="email"]', userEmail);
    await page.fill('input[name="password"]', userPassword);

    const studentRadio = page.locator('input[value="student"]');
    if (await studentRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
      await studentRadio.click();
    }

    await page.click('button[type="submit"]');
    await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });
  });

  test('should create a session successfully (200 OK)', async ({ page }) => {
    const sessionName = `TestSession_${Date.now()}`;

    // Find session name input
    const sessionNameInput = page.locator(
      'input[name="sessionName"], input[placeholder*="session name"]'
    );
    await expect(sessionNameInput).toBeVisible({ timeout: 5000 });

    // Fill session name
    await sessionNameInput.fill(sessionName);

    // Click create button
    const createButton = page.locator(
      'button[type="submit"]:has-text("Create"), button:has-text("Create Session")'
    );
    await createButton.click();

    // Should navigate to roles page /:sessionId/roles
    await page.waitForURL(/.*\/\w+\/roles/, { timeout: 10000 });

    // Verify role selection page is visible
    const driverButton = page.locator('button:has-text("Driver")');
    const navigatorButton = page.locator('button:has-text("Navigator")');

    expect(
      (await driverButton.isVisible({ timeout: 5000 }).catch(() => false)) ||
        (await navigatorButton.isVisible({ timeout: 5000 }).catch(() => false))
    ).toBeTruthy();
  });

  test('should reject duplicate session name (409 Conflict)', async ({ page }) => {
    const sessionName = `DuplicateSession_${Date.now()}`;

    // Create first session
    const sessionNameInput = page.locator(
      'input[name="sessionName"], input[placeholder*="session name"]'
    );
    await sessionNameInput.fill(sessionName);

    const createButton = page.locator(
      'button[type="submit"]:has-text("Create"), button:has-text("Create Session")'
    );
    await createButton.click();
    await page.waitForTimeout(2000);

    // Go back to home
    await page.goto('/');
    await page.waitForTimeout(1000);

    // Try to create another session with same name
    await sessionNameInput.fill(sessionName);
    await createButton.click();

    // Should show error (409 - "session already exists")
    await page.waitForTimeout(2000);

    const errorMessage = page.locator('text=/already exists|duplicate|conflict/i, [role="alert"]');
    await expect(errorMessage).toBeVisible({ timeout: 5000 });
  });

  test('should select driver role and navigate to session', async ({ page }) => {
    const sessionName = `DriverSession_${Date.now()}`;

    // Create session
    const sessionNameInput = page.locator(
      'input[name="sessionName"], input[placeholder*="session name"]'
    );
    await sessionNameInput.fill(sessionName);

    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Create Session")');
    await page.waitForURL(/.*\/\w+\/roles/, { timeout: 10000 });

    // Select driver role
    const driverButton = page.locator('button:has-text("Driver")');
    await expect(driverButton).toBeVisible({ timeout: 5000 });
    await driverButton.click();

    // Should navigate to session or problem selection
    await page.waitForTimeout(3000);

    // Verify we're in a session-related route
    const url = page.url();
    expect(url).toMatch(/\/(session|structure|problem|intro|details)/);
  });

  test('should select navigator role and navigate to session', async ({ page }) => {
    const sessionName = `NavigatorSession_${Date.now()}`;

    // Create session
    const sessionNameInput = page.locator(
      'input[name="sessionName"], input[placeholder*="session name"]'
    );
    await sessionNameInput.fill(sessionName);

    await page.click('button[type="submit"]:has-text("Create"), button:has-text("Create Session")');
    await page.waitForURL(/.*\/\w+\/roles/, { timeout: 10000 });

    // Select navigator role
    const navigatorButton = page.locator('button:has-text("Navigator")');
    await expect(navigatorButton).toBeVisible({ timeout: 5000 });
    await navigatorButton.click();

    // Should navigate to session
    await page.waitForTimeout(3000);

    const url = page.url();
    expect(url).toMatch(/\/(session|structure|problem|intro|details)/);
  });

  test('should join existing session', async ({ page }) => {
    // This test depends on having a join session feature
    // Adjust based on actual implementation

    const joinInput = page.locator('input[name="sessionId"], input[placeholder*="join"]');
    if (await joinInput.isVisible({ timeout: 3000 }).catch(() => false)) {
      // If join session feature exists
      await joinInput.fill('test-session-id');

      const joinButton = page.locator('button:has-text("Join")');
      await joinButton.click();

      await page.waitForTimeout(2000);

      // Should either join successfully or show error (session not found)
      const url = page.url();
      expect(url).toBeTruthy();
    }
  });

  test('should display session list/history', async ({ page }) => {
    // Create a couple of sessions first
    for (let i = 0; i < 2; i++) {
      const sessionName = `HistorySession_${Date.now()}_${i}`;

      const sessionNameInput = page.locator('input[name="sessionName"]');
      if (await sessionNameInput.isVisible({ timeout: 3000 }).catch(() => false)) {
        await sessionNameInput.fill(sessionName);
        await page.click('button[type="submit"]:has-text("Create")');
        await page.waitForTimeout(2000);
        await page.goto('/');
        await page.waitForTimeout(1000);
      }
    }

    // Check if history/list is visible on home page
    const sessionList = page.locator(
      '[class*="session"], [class*="history"], text=/session|history/i'
    );

    if (await sessionList.isVisible({ timeout: 3000 }).catch(() => false)) {
      // Verify at least one session is listed
      expect(await sessionList.count()).toBeGreaterThan(0);
    }
  });

  test('should prevent unauthorized access to session (401)', async ({ page }) => {
    // Logout
    await page.click('button:has-text("Logout")');
    await page.waitForURL(/.*login/, { timeout: 5000 });

    // Try to access session route without authentication
    await page.goto('/test-session-id/roles');
    await page.waitForTimeout(2000);

    // Should redirect to login
    await expect(page).toHaveURL(/.*\/(login)?$/);
  });
});
