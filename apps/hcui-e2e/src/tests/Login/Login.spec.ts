import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/Login/Login.page';
import { AllEstimatesPage } from '../../pages/AllEstimates/AllEstimates.page';
import { Config } from '../../Configurations/Configurations';

test.afterEach(async ({ page }) => {
  await page.close();
});

test('Login Test', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const allEstimatesPage = new AllEstimatesPage(page);

  await page.goto(Config.loginUrl);
  await loginPage.usernameInput.fill(Config.username);
  await loginPage.passwordInput.fill(Config.password);
  await loginPage.submitButton.click();
  await expect(allEstimatesPage.breadcrumb).toBeVisible({ timeout: 30000 });
});