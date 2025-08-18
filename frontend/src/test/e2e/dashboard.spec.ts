import { test, expect } from '@playwright/test';

test.describe('Dashboard Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.goto('/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/');
  });

  test('should display dashboard overview', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Good morning');
    await expect(page.locator('text=Content Planned')).toBeVisible();
    await expect(page.locator('text=Ideas Captured')).toBeVisible();
    await expect(page.locator('text=Goal Progress')).toBeVisible();
  });

  test('should navigate to different sections', async ({ page }) => {
    // Test navigation to Calendar
    await page.click('text=Calendar');
    await expect(page).toHaveURL('/calendar');
    await expect(page.locator('h1')).toContainText('Editorial Calendar');

    // Test navigation to Analytics
    await page.click('text=Analytics');
    await expect(page).toHaveURL('/analytics');
    await expect(page.locator('h1')).toContainText('Content Analytics');

    // Test navigation back to Dashboard
    await page.click('text=Dashboard');
    await expect(page).toHaveURL('/');
  });

  test('should display quick actions', async ({ page }) => {
    await expect(page.locator('text=Quick Actions')).toBeVisible();
    await expect(page.locator('text=New Content Idea')).toBeVisible();
    await expect(page.locator('text=Schedule Content')).toBeVisible();
    await expect(page.locator('text=Create Brief')).toBeVisible();
    await expect(page.locator('text=View Analytics')).toBeVisible();
  });

  test('should show content pillars with progress', async ({ page }) => {
    await expect(page.locator('text=Content Pillars')).toBeVisible();
    await expect(page.locator('text=Thought Leadership')).toBeVisible();
    await expect(page.locator('text=Product Education')).toBeVisible();
    await expect(page.locator('text=Industry Insights')).toBeVisible();
    await expect(page.locator('text=Community Building')).toBeVisible();
  });
});