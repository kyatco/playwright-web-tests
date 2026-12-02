import {
  test as base,
  expect,
  type Fixtures,
  type Page,
  type PlaywrightTestArgs,
  type PlaywrightTestOptions,
} from '@playwright/test';
import { env } from '../config/env';
import { users, type Username } from '../data/users';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { InventoryPage } from '../pages/InventoryPage';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';

export type WebFixtures = {
  login: LoginPage;
  inventory: InventoryPage;
  product: ProductPage;
  cart: CartPage;
  checkout: CheckoutPage;
  /** Who `loggedIn` signs in as: standard_user, or problem_user when INJECT_BUG=true. */
  shopper: Username;
  /** Starts the test signed in (session cookie) on the Products page, skipping the login form. */
  loggedIn: Username;
};

/** SauceDemo keeps the session in a `session-username` cookie, so tests can skip the login UI. */
export async function signInWithCookie(page: Page, username: string) {
  const { hostname } = new URL(env.webUrl);
  await page.context().addCookies([{ name: 'session-username', value: username, domain: hostname, path: '/' }]);
}

/** Fixture definitions, shared by the spec tests (below) and the BDD steps (steps/fixtures.ts). */
export const webFixtures: Fixtures<WebFixtures, {}, PlaywrightTestArgs & PlaywrightTestOptions> = {
  login: async ({ page }, use) => use(new LoginPage(page)),
  inventory: async ({ page }, use) => use(new InventoryPage(page)),
  product: async ({ page }, use) => use(new ProductPage(page)),
  cart: async ({ page }, use) => use(new CartPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),

  shopper: [
    async ({}, use, testInfo) => {
      if (env.injectBug) {
        testInfo.annotations.push({ type: 'injected-bugs', description: 'Signed in as problem_user (SauceDemo built-in defects)' });
      }
      await use(env.injectBug ? users.problem : users.standard);
    },
    { option: true },
  ],

  loggedIn: async ({ page, inventory, shopper }, use) => {
    await signInWithCookie(page, shopper);
    await inventory.open();
    await use(shopper);
  },
};

export const test = base.extend<WebFixtures>(webFixtures);
export { expect };
