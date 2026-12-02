import { expect, type Locator, type Page } from '@playwright/test';
import { PASSWORD } from '../data/users';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly username: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly error: Locator;

  constructor(page: Page) {
    super(page);
    this.username = this.byTest('username');
    this.password = this.byTest('password');
    this.submit = this.byTest('login-button');
    this.error = this.byTest('error');
  }

  async open() {
    await this.page.goto('/');
    await expect(this.username).toBeVisible();
  }

  async login(username: string, password: string = PASSWORD) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}
