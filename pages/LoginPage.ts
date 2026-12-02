import { expect, type Locator, type Page } from '@playwright/test';
import type { Credentials } from '../data/users';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.email = this.byTest('email');
    this.password = this.byTest('password');
    this.submit = this.byTest('login-submit');
    this.error = this.byTest('login-error');
  }

  async open() {
    await this.page.goto('/auth/login');
    await expect(this.email).toBeVisible();
  }

  async login(user: Credentials) {
    await this.email.fill(user.email);
    await this.password.fill(user.password);
    await this.submit.click();
  }
}
