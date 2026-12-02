import { test as base, expect, type Fixtures, type Page, type PlaywrightTestArgs, type PlaywrightTestOptions } from '@playwright/test';
import { ToolshopApi } from './ToolshopApi';
import { env } from '../config/env';
import { injectedFaults, installFaults } from './faults';
import { users, type Credentials, type User } from '../data/users';
import { AccountPage } from '../pages/AccountPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { ProductPage } from '../pages/ProductPage';

export type WebFixtures = {
  api: ToolshopApi;
  home: HomePage;
  product: ProductPage;
  login: LoginPage;
  account: AccountPage;
  checkout: CheckoutPage;
  /** User to sign in as via `loggedIn`. Override per test with `test.use({ user: users.customer2 })`. */
  user: User;
  /** Signs in through the API and injects the token, skipping the login UI. */
  loggedIn: User;
};

/** Signs in through the API and injects the JWT so the next page load is already authenticated. */
export async function signInViaApi(page: Page, api: ToolshopApi, creds: Credentials) {
  const token = await api.login(creds);
  // Toolshop's Angular app reads the JWT from localStorage on startup. Seed it only on the first
  // page load (sessionStorage flag), so signing out inside a test isn't undone by the next navigation.
  await page.addInitScript((t) => {
    if (!window.sessionStorage.getItem('__auth-seeded')) {
      window.localStorage.setItem('auth-token', t);
      window.sessionStorage.setItem('__auth-seeded', '1');
    }
  }, token);
}

/** Fixture definitions, shared by the spec tests (below) and the BDD steps (bdd/steps/fixtures.ts). */
export const webFixtures: Fixtures<WebFixtures, {}, PlaywrightTestArgs & PlaywrightTestOptions> = {
  api: async ({ request }, use) => use(new ToolshopApi(request)),
  home: async ({ page }, use) => use(new HomePage(page)),
  product: async ({ page }, use) => use(new ProductPage(page)),
  login: async ({ page }, use) => use(new LoginPage(page)),
  account: async ({ page }, use) => use(new AccountPage(page)),
  checkout: async ({ page }, use) => use(new CheckoutPage(page)),

  user: [users.customer, { option: true }],

  // Wraps the built-in page: when INJECT_BUG=true, simulated defects are installed on every browser page.
  // (Done on `page` rather than an auto fixture so API-only tests never launch a browser.)
  page: async ({ page }, use, testInfo) => {
    if (env.injectBug) {
      await installFaults(page);
      testInfo.annotations.push({ type: 'injected-bugs', description: injectedFaults.join('; ') });
    }
    await use(page);
  },

  loggedIn: async ({ page, api, user }, use) => {
    await signInViaApi(page, api, user);
    await use(user);
  },
};

export const test = base.extend<WebFixtures>(webFixtures);

export { expect };
