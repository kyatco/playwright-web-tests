/**
 * Web app under test: SauceDemo (https://www.saucedemo.com), Sauce Labs' public practice store.
 * Override with WEB_URL to point at another copy.
 *
 * INJECT_BUG=true signs in as SauceDemo's built-in `problem_user`, whose store has real defects
 * (broken sorting, wrong product images/details, broken checkout form). Powers the Lab's "Inject a bug" toggle.
 */
export const env = {
  webUrl: process.env.WEB_URL ?? 'https://www.saucedemo.com',
  injectBug: process.env.INJECT_BUG === 'true',
};
