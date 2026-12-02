import { test, expect } from '../support/fixtures';
import { users } from '../data/users';

test.describe('Authentication', () => {
  test('customer can sign in and lands on My account @smoke', async ({ page, login, account }) => {
    await login.open();
    await login.login(users.customer);

    await expect(page).toHaveURL(/\/account$/);
    await expect(account.title).toHaveText('My account');
    await expect(account.navMenuName).toContainText(`${users.customer.firstName} ${users.customer.lastName}`);
  });

  test('wrong password shows an error and stays on the login page @regression', async ({ page, login }) => {
    await login.open();
    await login.login({ email: users.customer.email, password: 'wrong-password' });

    await expect(login.error).toHaveText('Invalid email or password');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });

  test('empty form shows required-field validation @regression', async ({ login }) => {
    await login.open();
    await login.submit.click();

    await expect(login.page.locator('[data-test="email-error"]')).toBeVisible();
    await expect(login.page.locator('[data-test="password-error"]')).toBeVisible();
  });

  test('signed-in user can sign out @regression', async ({ page, loggedIn, account }) => {
    await page.goto('/account');
    await expect(account.title).toHaveText('My account');

    await account.signOut();

    await expect(page).toHaveURL(/\/auth\/login$/);
    await expect(account.navSignIn).toBeVisible();
  });

  test('protected page redirects anonymous users to login @regression', async ({ page }) => {
    await page.goto('/account');
    await expect(page).toHaveURL(/\/auth\/login$/);
  });
});
