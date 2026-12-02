import { test, expect } from '../support/fixtures';
import { users } from '../data/users';

test.describe('Authentication', () => {
  test.beforeEach(async ({ login }) => {
    await login.open();
  });

  test('standard user signs in and lands on Products @smoke', async ({ page, login, inventory }) => {
    await login.login(users.standard);

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventory.title).toHaveText('Products');
    await expect(inventory.items).toHaveCount(6);
  });

  const rejected = [
    { name: 'locked-out user', user: users.lockedOut, password: undefined, error: 'Epic sadface: Sorry, this user has been locked out.' },
    { name: 'wrong password', user: users.standard, password: 'wrong', error: 'Epic sadface: Username and password do not match any user in this service' },
    { name: 'unknown user', user: 'nobody', password: undefined, error: 'Epic sadface: Username and password do not match any user in this service' },
    { name: 'empty username', user: '', password: undefined, error: 'Epic sadface: Username is required' },
    { name: 'empty password', user: users.standard, password: '', error: 'Epic sadface: Password is required' },
  ];

  for (const { name, user, password, error } of rejected) {
    test(`sign-in is rejected: ${name} @regression`, async ({ page, login }) => {
      await login.login(user, password);

      await expect(login.error).toHaveText(error);
      await expect(page).not.toHaveURL(/inventory/);
    });
  }

  test('signed-in user can log out @regression', async ({ page, login, inventory }) => {
    await login.login(users.standard);
    await expect(inventory.title).toHaveText('Products');

    await inventory.logout();

    await expect(page).toHaveURL(/saucedemo\.com\/?$|\/$/);
    await expect(login.submit).toBeVisible();
  });

  test('protected pages redirect anonymous visitors to login @regression', async ({ page, login }) => {
    await page.goto('/inventory.html');

    await expect(login.error).toHaveText("Epic sadface: You can only access '/inventory.html' when you are logged in.");
  });
});
