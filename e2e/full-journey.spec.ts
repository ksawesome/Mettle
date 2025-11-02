import { test, expect } from '@playwright/test';

/**
 * E2E Tests for New Architecture (FSD + Layered Backend)
 * 
 * Tests the full user journey:
 * 1. Signup (POST /signup - returns 201)
 * 2. Login (POST /login - returns 200)
 * 3. Session creation (POST /session/create - returns 200)
 * 4. Role selection (/roles page)
 * 5. Session interactions
 */

test.describe('Full User Journey - New Architecture', () => {
	const uniqueEmail = `testuser_${Date.now()}@example.com`;
	const password = 'SecurePass123!';
	
	test.beforeEach(async ({ page }) => {
		// Set longer timeout for setup
		test.setTimeout(60000);
	});

	test('should complete signup to session flow', async ({ page }) => {
		// Step 1: Navigate to home page
		await page.goto('/');
		
		// Should redirect to login if not authenticated
		await page.waitForURL(/.*\/(login)?$/, { timeout: 5000 });

		// Step 2: Navigate to signup
		const signupButton = page.locator('a[href="/register"], button:has-text("Sign Up"), a:has-text("Sign Up")');
		await expect(signupButton).toBeVisible({ timeout: 5000 });
		await signupButton.click();
		
		await page.waitForURL('/register', { timeout: 5000 });

		// Step 3: Fill signup form
		await page.fill('input[name="email"], input[type="email"]', uniqueEmail);
		await page.fill('input[name="password"], input[type="password"]', password);
		
		// Select student designation (radio button or select)
		const studentRadio = page.locator('input[value="student"], input[id="student"]');
		if (await studentRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
			await studentRadio.click();
		}

		// Submit signup form
		const submitButton = page.locator('button[type="submit"]');
		await submitButton.click();

		// Wait for redirect after successful signup (201 Created)
		// New architecture redirects to home page after signup
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

		// Verify we're authenticated (check for logout button or user info)
		const userIndicator = page.locator('button:has-text("Logout"), [class*="user"], text=/logged in|welcome/i').first();
		await expect(userIndicator).toBeVisible({ timeout: 5000 });
	});

	test('should login with existing credentials', async ({ page }) => {
		// First, create a user (reusing signup flow)
		await page.goto('/register');
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		
		const studentRadio = page.locator('input[value="student"]');
		if (await studentRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
			await studentRadio.click();
		}
		
		await page.click('button[type="submit"]');
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

		// Logout
		const logoutButton = page.locator('button:has-text("Logout")');
		await logoutButton.click();
		await page.waitForURL(/.*login/, { timeout: 5000 });

		// Step 4: Login with same credentials
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		await page.click('button[type="submit"]');

		// Should redirect to home after successful login (200 OK)

		// Should redirect to home after successful login (200 OK)
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });
		
		// Verify authenticated
		await expect(page.locator('button:has-text("Logout")')).toBeVisible({ timeout: 5000 });
	});

	test('should create a session and select role', async ({ page }) => {
		// Login first
		await page.goto('/login');
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		await page.click('button[type="submit"]');
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

		// Step 5: Create a new session
		// HomePage should have "Create Session" or "Join Session" buttons (FSD structure)
		const createSessionButton = page.locator('button:has-text("Create"), button:has-text("New Session"), input[placeholder*="session"]').first();
		
		// If there's a form to create session
		const sessionNameInput = page.locator('input[name="sessionName"], input[placeholder*="session name"]');
		if (await sessionNameInput.isVisible({ timeout: 3000 }).catch(() => false)) {
			const sessionName = `TestSession_${Date.now()}`;
			await sessionNameInput.fill(sessionName);
			
			// Submit create session form
			const createButton = page.locator('button[type="submit"]:has-text("Create"), button:has-text("Create Session")');
			await createButton.click();
			
			// Should navigate to roles page /:sessionId/roles
			await page.waitForURL(/.*\/roles/, { timeout: 10000 });
		}

		// Step 6: Select role (Driver or Navigator)
		const driverButton = page.locator('button:has-text("Driver"), [role="button"]:has-text("Driver")').first();
		const navigatorButton = page.locator('button:has-text("Navigator"), [role="button"]:has-text("Navigator")').first();
		
		if (await driverButton.isVisible({ timeout: 5000 }).catch(() => false)) {
			await driverButton.click();
			
			// Should navigate to session or problem selection
			await page.waitForTimeout(2000); // Wait for navigation
			
			// Verify we're in a session-related route
			const url = page.url();
			expect(url).toMatch(/\/(session|structure|problem|intro)/);
		}
	});

	test('should handle login with invalid credentials (401)', async ({ page }) => {
		// Navigate to login page
		await page.goto('/login');
		await page.waitForURL('/login', { timeout: 5000 });

		// Try to login with invalid credentials
		await page.fill('input[name="email"]', 'nonexistent@example.com');
		await page.fill('input[name="password"]', 'WrongPassword123');
		await page.click('button[type="submit"]');

		// Should show error message (401 Unauthorized from new architecture)
		await page.waitForTimeout(2000);

		// Check for error message or popup
		const errorMessage = page.locator('text=/error|invalid|incorrect|unauthorized/i, [role="alert"], [class*="error"]');
		await expect(errorMessage).toBeVisible({ timeout: 5000 });
		
		// Should stay on login page
		await expect(page).toHaveURL('/login');
	});

	test('should prevent duplicate email signup (409)', async ({ page }) => {
		// First signup
		await page.goto('/register');
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		
		const studentRadio = page.locator('input[value="student"]');
		if (await studentRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
			await studentRadio.click();
		}
		
		await page.click('button[type="submit"]');
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

		// Logout
		await page.locator('button:has-text("Logout")').click();
		await page.waitForURL(/.*login/, { timeout: 5000 });

		// Try to signup again with same email
		await page.goto('/register');
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		
		if (await studentRadio.isVisible({ timeout: 2000 }).catch(() => false)) {
			await studentRadio.click();
		}
		
		await page.click('button[type="submit"]');

		// Should show error (409 Conflict from new architecture)
		await page.waitForTimeout(2000);
		
		const errorMessage = page.locator('text=/already exists|duplicate|conflict/i, [role="alert"]');
		await expect(errorMessage).toBeVisible({ timeout: 5000 });
		
		// Should stay on register page
		await expect(page).toHaveURL('/register');
	});

	test('should validate required form fields', async ({ page }) => {
	test('should validate required form fields', async ({ page }) => {
		// Navigate to signup page
		await page.goto('/register');

		// Try to submit empty form
		const submitButton = page.locator('button[type="submit"]');
		await submitButton.click();

		// Should show validation errors
		await page.waitForTimeout(1000);

		// Check for validation error messages
		const hasValidationError = await page.locator('text=/required|invalid|error|fill/i, [class*="error"]').isVisible({ timeout: 3000 }).catch(() => false);
		const isStillOnRegister = page.url().includes('register');

		expect(hasValidationError || isStillOnRegister).toBeTruthy();
	});

	test('should handle session creation with duplicate name (409)', async ({ page }) => {
		// Login first
		await page.goto('/login');
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		await page.click('button[type="submit"]');
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });

		// Create first session
		const sessionName = `DuplicateTest_${Date.now()}`;
		const sessionNameInput = page.locator('input[name="sessionName"], input[placeholder*="session name"]');
		
		if (await sessionNameInput.isVisible({ timeout: 3000 }).catch(() => false)) {
			await sessionNameInput.fill(sessionName);
			await page.locator('button[type="submit"]:has-text("Create"), button:has-text("Create Session")').click();
			
			// Wait for session to be created
			await page.waitForTimeout(2000);
			
			// Go back to home
			await page.goto('/');
			
			// Try to create another session with same name
			await sessionNameInput.fill(sessionName);
			await page.locator('button[type="submit"]:has-text("Create"), button:has-text("Create Session")').click();
			
			// Should show error (409 Conflict - "session already exists")
			await page.waitForTimeout(2000);
			
			const errorMessage = page.locator('text=/already exists|duplicate|conflict/i, [role="alert"]');
			await expect(errorMessage).toBeVisible({ timeout: 5000 });
		}
	});

	test('should navigate between FSD pages correctly', async ({ page }) => {
		// Test navigation structure for new FSD architecture
		
		// Start at home (unauthenticated)
		await page.goto('/');
		await expect(page).toHaveURL(/.*\/(login)?$/);

		// Navigate to register
		await page.click('a[href="/register"]');
		await expect(page).toHaveURL('/register');

		// Navigate back to login
		await page.click('a[href="/login"], button:has-text("Login")');
		await expect(page).toHaveURL('/login');

		// Login
		await page.fill('input[name="email"]', uniqueEmail);
		await page.fill('input[name="password"]', password);
		await page.click('button[type="submit"]');
		
		// Should be on authenticated home
		await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });
		
		// Verify authenticated routes are accessible
		const authenticatedIndicators = [
			page.locator('button:has-text("Logout")'),
			page.locator('text=/session|create|join/i'),
		];
		
		let foundAuthUI = false;
		for (const indicator of authenticatedIndicators) {
			if (await indicator.isVisible({ timeout: 3000 }).catch(() => false)) {
				foundAuthUI = true;
				break;
			}
		}
		
		expect(foundAuthUI).toBeTruthy();
	});
});

