# E2E Tests for New Architecture

This directory contains end-to-end tests using Playwright for the refactored Mettle application.

## Test Structure

### Test Files

1. **`full-journey.spec.ts`** - Complete user journey tests
   - Signup → Login → Session creation → Role selection
   - Tests full workflow integration

2. **`auth.spec.ts`** - Authentication flow tests
   - Signup (POST /signup - 201 Created)
   - Login (POST /login - 200 OK)
   - Invalid credentials (401 Unauthorized)
   - Duplicate email (409 Conflict)
   - Form validation
   - Session persistence
   - Logout

3. **`session.spec.ts`** - Session management tests
   - Create session (POST /session/create - 200 OK)
   - Duplicate session name (409 Conflict)
   - Role selection (Driver/Navigator)
   - Join session
   - Session history
   - Unauthorized access (401)

## New Architecture Coverage

### REST API Endpoints Tested

#### Authentication

- `POST /signup` → 201 Created (success), 409 Conflict (duplicate email)
- `POST /login` → 200 OK (success), 401 Unauthorized (invalid credentials)

#### Sessions

- `POST /session/create` → 200 OK (success), 409 Conflict (duplicate name), 401 Unauthorized
- `GET /session/details` → 200 OK (success), 404 Not Found, 401 Unauthorized

### FSD Routes Tested

#### Public Routes

- `/` - HomePage (redirects to /login if not authenticated)
- `/login` - LoginPage
- `/register` - SignupPage

#### Authenticated Routes

- `/` - HomePage (authenticated view with session management)
- `/:sessionId/roles` - RolesPage (Driver/Navigator selection)
- `/intro` - IntroScreen
- `/session` - SessionScreen
- `/history` - HistoryScreen

## Running Tests

### Run All E2E Tests

```powershell
npx playwright test
```

### Run Specific Test File

```powershell
npx playwright test e2e/auth.spec.ts
npx playwright test e2e/session.spec.ts
npx playwright test e2e/full-journey.spec.ts
```

### Run in UI Mode (Interactive)

```powershell
npx playwright test --ui
```

### Run in Headed Mode (See Browser)

```powershell
npx playwright test --headed
```

### Run in Debug Mode

```powershell
npx playwright test --debug
```

### Run Specific Browser

```powershell
npx playwright test --project=chromium
npx playwright test --project=firefox
npx playwright test --project=webkit
```

## Test Configuration

Configuration is in `playwright.config.ts`:

- **Base URL**: `http://localhost:3000`
- **Timeout**: 30s per test
- **Retries**: 2 on CI, 0 locally
- **Workers**: 1 on CI, parallel locally
- **Browsers**: Chromium, Firefox, WebKit
- **Screenshots**: On failure
- **Trace**: On first retry

### Web Server

Tests automatically start the application:

```powershell
# Command: npm run setup:docker
# Timeout: 120s
# Port: 3000
```

## Test Patterns

### Authentication Setup

```typescript
test.beforeEach(async ({ page }) => {
  // Create user and login
  await page.goto('/register');
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL(/.*\/(home|intro)?$/, { timeout: 10000 });
});
```

### Waiting for Navigation

```typescript
// Wait for URL pattern
await page.waitForURL(/.*\/roles/, { timeout: 10000 });

// Wait for URL path
await page.waitForURL('/login', { timeout: 5000 });
```

### Error Handling Tests

```typescript
// Fill form with invalid data
await page.fill('input[name="email"]', 'invalid@example.com');
await page.click('button[type="submit"]');

// Check for error message
const errorMessage = page.locator('text=/error|invalid/i, [role="alert"]');
await expect(errorMessage).toBeVisible({ timeout: 5000 });

// Verify stayed on same page
await expect(page).toHaveURL('/login');
```

### Testing HTTP Status Codes

E2E tests verify expected behavior for different status codes:

- **201 Created**: Successful signup, redirects to home
- **200 OK**: Successful login/session creation, redirects appropriately
- **401 Unauthorized**: Shows error, stays on page
- **409 Conflict**: Shows "already exists" error, stays on page
- **404 Not Found**: Shows error or redirects

## Selectors

### Best Practices

- ✅ Use semantic selectors: `button:has-text("Login")`, `input[name="email"]`
- ✅ Use role selectors: `[role="alert"]`, `[role="button"]`
- ✅ Use text matching: `text=/error|invalid/i`
- ❌ Avoid class selectors: `[class*="btn-primary"]`
- ❌ Avoid test IDs unless necessary

### Common Selectors

```typescript
// Form fields
page.locator('input[name="email"]');
page.locator('input[type="password"]');
page.locator('button[type="submit"]');

// Buttons
page.locator('button:has-text("Login")');
page.locator('button:has-text("Create Session")');

// Error messages
page.locator('text=/error|invalid/i');
page.locator('[role="alert"]');
page.locator('[class*="error"]');

// Auth indicators
page.locator('button:has-text("Logout")');
page.locator('text=/welcome|logged in/i');
```

## Debugging

### Visual Debugging

```powershell
# Open Playwright Inspector
npx playwright test --debug

# Step through tests
# Set breakpoints in code with: await page.pause()
```

### Screenshots & Traces

```powershell
# View test report with screenshots
npx playwright show-report

# Recorded traces available in playwright-report/ for failed tests
```

### Console Logs

```typescript
// Listen to console messages
page.on('console', (msg) => console.log(msg.text()));

// Listen to page errors
page.on('pageerror', (err) => console.log(err));
```

## CI/CD Integration

Tests are configured for CI with:

- Retry on failure (2 retries)
- Serial execution (workers: 1)
- HTML report generation
- Screenshot/trace on failure

### GitHub Actions Example

```yaml
- name: Install Playwright
  run: npx playwright install --with-deps

- name: Run E2E tests
  run: npx playwright test

- name: Upload test report
  if: always()
  uses: actions/upload-artifact@v3
  with:
    name: playwright-report
    path: playwright-report/
```

## Troubleshooting

### Test Timeouts

- Increase timeout: `test.setTimeout(60000);`
- Increase wait timeout: `{ timeout: 15000 }`
- Check if server is starting properly

### Selector Not Found

- Use `await page.waitForSelector()` before interacting
- Check if element is visible: `{ timeout: 5000 }`
- Use fallback selectors with `.catch(() => false)`

### Navigation Issues

- Use `await page.waitForURL()` after navigation actions
- Check redirect patterns match: `/.*\/(home|intro)?$/`
- Verify authentication state before accessing protected routes

### Flaky Tests

- Add explicit waits: `await page.waitForTimeout(1000)`
- Wait for network idle: `await page.waitForLoadState('networkidle')`
- Use `test.retry()` for inherently flaky tests

## Best Practices

1. **Test Independence**: Each test should be independent and not rely on others
2. **Use beforeEach**: Setup common state in `beforeEach` hook
3. **Clean Up**: Tests clean up automatically via page isolation
4. **Unique Data**: Use timestamps for unique emails/session names
5. **Wait Properly**: Use `waitForURL`, `waitForSelector`, not arbitrary timeouts
6. **Test User Flows**: Test complete workflows, not just isolated actions
7. **Error States**: Test both success and error scenarios
8. **Multiple Browsers**: Run on Chromium, Firefox, WebKit for compatibility

## Next Steps

### Phase 5C Remaining Tasks

- [ ] Test problem selection flow
- [ ] Test socket.io real-time features
- [ ] Test collaborative session interactions
- [ ] Test role switching
- [ ] Test session exit/cleanup
- [ ] Performance testing (load times, API response times)

### Future Enhancements

- Visual regression testing with Playwright screenshots
- API testing with Playwright's `request` context
- Accessibility testing with `@axe-core/playwright`
- Load testing with k6 or Artillery

---

**Last Updated**: Phase 5C - November 2024  
**Test Coverage**: Authentication, Session Management, FSD Navigation  
**Framework**: Playwright v1.40+
