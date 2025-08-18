import { test, expect } from '@playwright/test';

test.describe('Calendar Functionality', () => {
  test.beforeEach(async ({ page }) => {
    // Mock authentication
    await page.goto('/login');
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await page.goto('/calendar');
  });

  test('should display calendar interface', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Editorial Calendar');
    await expect(page.locator('text=Plan, schedule, and organize your content strategy')).toBeVisible();
  });

  test('should allow switching between calendar views', async ({ page }) => {
    // Test Month view (default)
    await expect(page.locator('button:has-text("Month")')).toHaveClass(/bg-white/);
    
    // Switch to Week view
    await page.click('button:has-text("Week")');
    await expect(page.locator('button:has-text("Week")')).toHaveClass(/bg-white/);
    
    // Switch to Day view
    await page.click('button:has-text("Day")');
    await expect(page.locator('button:has-text("Day")')).toHaveClass(/bg-white/);
  });

  test('should open new content modal', async ({ page }) => {
    await page.click('button:has-text("New Content")');
    
    await expect(page.locator('text=Create New Content')).toBeVisible();
    await expect(page.locator('input[placeholder*="Content title"]')).toBeVisible();
    await expect(page.locator('textarea[placeholder*="Content description"]')).toBeVisible();
  });

  test('should create new content', async ({ page }) => {
    await page.click('button:has-text("New Content")');
    
    await page.fill('input[placeholder*="Content title"]', 'Test Blog Post');
    await page.fill('textarea[placeholder*="Content description"]', 'This is a test blog post description');
    await page.selectOption('select', 'blog');
    await page.fill('input[type="date"]', '2024-02-15');
    
    await page.click('button:has-text("Schedule Content")');
    
    // Modal should close after successful creation
    await expect(page.locator('text=Create New Content')).not.toBeVisible();
  });

  test('should navigate between months', async ({ page }) => {
    const currentMonth = await page.locator('h2').textContent();
    
    // Click next month
    await page.click('button[aria-label*="next"]');
    const nextMonth = await page.locator('h2').textContent();
    
    expect(nextMonth).not.toBe(currentMonth);
    
    // Click previous month
    await page.click('button[aria-label*="prev"]');
    const prevMonth = await page.locator('h2').textContent();
    
    expect(prevMonth).toBe(currentMonth);
  });
});