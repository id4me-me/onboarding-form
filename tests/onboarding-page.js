import { expect } from "@playwright/test";

export class OnboardingPage {
  constructor(page) {
    this.page = page;

    //locators
    this.firstName = page.getByLabel("First Name *");
    this.lastName = page.getByLabel("Last Name *");
    this.email = page.getByLabel("Email Address *");
    this.phone = page.getByLabel("Phone Number *");
    this.dob = page.getByLabel("Date of Birth *");
    this.company = page.getByLabel("Company (Optional)");
    this.submitBtn = page.locator('button[type="submit"]');

    //dropdown triggers
    this.stateTrigger = page
      .locator('[data-slot="select-trigger"]')
      .filter({ hasText: /Select your state/i })
      .first();

    this.genderTrigger = page
      .locator('[data-slot="select-trigger"]')
      .filter({ hasText: /Select your gender/i })
      .first();

    //dropdown content
    this.selectContent = page
      .locator('[data-slot="select-content"][data-state="open"]')
      .last();
  }

  async goto() {
    await this.page.goto("/");
  }

  async submit() {
    await expect(this.submitBtn).toBeVisible();
    await this.submitBtn.click();
  }

  async openStateDropdown() {
    await expect(this.stateTrigger).toBeVisible();
    await this.stateTrigger.click();
    await expect(this.selectContent).toBeVisible();
    return this.selectContent;
  }

  async openGenderDropdown() {
    await expect(this.genderTrigger).toBeVisible();
    await this.genderTrigger.click();
    await expect(this.selectContent).toBeVisible();
    return this.selectContent;
  }
}
