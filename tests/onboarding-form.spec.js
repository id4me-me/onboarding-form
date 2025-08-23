import { test, expect } from "@playwright/test";

import {
  VALID_INPUT, ERR,
  isInvalid, expectInputValid,
  setDOB, dateYearsAgo, dateYearsAgoLoose,
  fillAllValidExcept
} from "./helpers/form-helpers.js";

import { OnboardingPage } from "./onboarding-page.js";

test.describe("Onboarding Form", () => {
  test.beforeEach(async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.goto();
  });

  test("should display all form fields", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await expect(onboarding.firstName).toBeVisible();
    await expect(onboarding.lastName).toBeVisible();
    await expect(onboarding.email).toBeVisible();
    await expect(onboarding.phone).toBeVisible();
    await expect(onboarding.dob).toBeVisible();
    await expect(onboarding.company).toBeVisible();
    await expect(onboarding.submitBtn).toBeVisible();
  });

  test("required errors surface when submitting empty form", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.submit();

    await expect(page.getByText(ERR.firstRequired)).toBeVisible();
    await expect(page.getByText(ERR.lastRequired)).toBeVisible();
    await expect(page.getByText(ERR.emailRequired)).toBeVisible();
    await expect(page.getByText(ERR.phoneRequired)).toBeVisible();
    await expect(page.getByText(ERR.stateRequired)).toBeVisible();
    await expect(page.getByText(ERR.genderRequired)).toBeVisible();
    await expect(page.getByText(ERR.dobRequired)).toBeVisible();
  });

  test("first & last name must be at least 2 characters", async ({ page }) => {
    const onboarding = new OnboardingPage(page);

    await onboarding.firstName.fill("m");
    await onboarding.lastName.fill("m");
    await onboarding.submit();

    expect(await isInvalid(page, onboarding.firstName, [ERR.firstTooShort])).toBeTruthy();
    expect(await isInvalid(page, onboarding.lastName, [ERR.lastTooShort])).toBeTruthy();

    await onboarding.firstName.fill("Mo");
    await onboarding.lastName.fill("Li");
    await onboarding.submit();

    await expectInputValid(page, onboarding.firstName, [ERR.firstTooShort]);
    await expectInputValid(page, onboarding.lastName, [ERR.lastTooShort]);
  });

  test("email must not be empty, rejects bad formats, accepts valid formats", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.email.fill("");
    await onboarding.submit();
    await expect(page.getByText(ERR.emailRequired)).toBeVisible();

    const EMAIL_ERRORS = [
      ERR.emailInvalid,
      /include an '@'/i,
      /wrong position/i,
      /should not contain the symbol/i
    ];

    const BAD_EMAILS = ["userscom", "user@.com", "use@gma+com"];
    for (const bad of BAD_EMAILS) {
      await onboarding.email.fill(bad);
      await onboarding.email.blur();
      expect(await isInvalid(page, onboarding.email, EMAIL_ERRORS)).toBeTruthy();
    }

    const GOOD_EMAILS = ["user@domain.com", "user.name@domain.co.au"];
    for (const good of GOOD_EMAILS) {
      await onboarding.email.fill(good);
      await onboarding.email.blur();
      await expectInputValid(page, onboarding.email, EMAIL_ERRORS);
    }
  });

  test("phone has AU formats only, bad formats rejected, spacing variants accepted", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await fillAllValidExcept(page, { phone: true });

    await onboarding.phone.fill("");
    await onboarding.submit();
    await expect(page.getByText(ERR.phoneRequired)).toBeVisible();

    for (const bad of ["989999", "+1 415 555 1212"]) {
      await onboarding.phone.fill(bad);
      await onboarding.submit();
      expect(
        await isInvalid(page, onboarding.phone, [ERR.phoneInvalid, ERR.phoneRequired, /invalid/i])
      ).toBeTruthy();
    }

    for (const good of [
      VALID_INPUT.phoneAUS1,
      VALID_INPUT.phoneAUS2,
      VALID_INPUT.phoneAUS3,
      VALID_INPUT.phoneAUS4
    ]) {
      await onboarding.phone.fill(good);
      await onboarding.phone.blur();
      await expectInputValid(page, onboarding.phone, [ERR.phoneInvalid, ERR.phoneRequired]);
    }
  });

  test("state is required field with 8 options visible", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.submit();
    await expect(page.getByText(ERR.stateRequired)).toBeVisible();

    const expected = [
      "New South Wales", "Victoria", "Queensland", "Western Australia",
      "South Australia", "Tasmania", "Australian Capital Territory", "Northern Territory",
    ];

    const menu = await onboarding.openStateDropdown();
    const items = menu.locator('[data-slot="select-item"]');
    await expect(items).toHaveCount(8);

    const texts = await items.allInnerTexts();
    for (const name of expected) expect(texts.some(t => t.trim() === name)).toBeTruthy();

    await items.filter({ hasText: VALID_INPUT.state }).first().click();
    await expect(page.getByText(ERR.stateRequired)).toBeHidden();
  });

  test("gender is required field with 5 options visible", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await onboarding.submit();
    await expect(page.getByText(ERR.genderRequired)).toBeVisible();

    const expected = ["Male", "Female", "Non-binary", "Prefer not to say", "Other"];

    const menu = await onboarding.openGenderDropdown();
    const items = menu.locator('[data-slot="select-item"]');
    await expect(items).toHaveCount(5);

    const texts = await items.allInnerTexts();
    for (const name of expected) expect(texts.some(t => t.trim() === name)).toBeTruthy();

    await items.filter({ hasText: VALID_INPUT.gender }).first().click();
    await expect(page.getByText(ERR.genderRequired)).toBeHidden();
  });

  test("DOB must be between 13 and 120 years old & not in future", async ({ page }) => {
    const onboarding = new OnboardingPage(page);
    await fillAllValidExcept(page, { dob: true });

    await onboarding.dob.fill("");
    await onboarding.submit();
    await expect(page.getByText(ERR.dobRequired)).toBeVisible();

    await setDOB(page, dateYearsAgoLoose(12));
    await onboarding.submit();
    await expect(page.getByText(ERR.dobTooYoung)).toBeVisible();

    await setDOB(page, dateYearsAgoLoose(121));
    await onboarding.submit();
    await expect(page.getByText(ERR.dobTooOld)).toBeVisible();

    const future = new Date();
    future.setDate(future.getDate() + 1);
    await setDOB(page, future);
    await onboarding.submit();
    await expect(page.getByText(ERR.dobFuture)).toBeVisible();

    await setDOB(page, dateYearsAgo(13));
    await onboarding.submit();
    await expectInputValid(page, onboarding.dob, [
      ERR.dobRequired,
      ERR.dobTooYoung,
      ERR.dobTooOld,
      ERR.dobFuture,
    ]);
  });

  test("company is optional & accepts minimum 2 characters if filled", async ({ page }) => {
    const onboarding = new OnboardingPage(page);

    await onboarding.company.fill("");
    await onboarding.submit();
    await expect(page.getByText(ERR.companyTooShort)).toBeHidden();

    await onboarding.company.fill("h");
    await onboarding.submit();
    await expect(page.getByText(ERR.companyTooShort)).toBeVisible();

    await onboarding.company.fill("Hi");
    await expect(page.getByText(ERR.companyTooShort)).toBeHidden();
  });

  test("form submits successfully with valid data", async ({ page }) => {
    const onboarding = new OnboardingPage(page);

    await fillAllValidExcept(page);
    await onboarding.submit();
    await page.waitForLoadState("networkidle");
    const successCard = page.locator("div.text-center");
    await expect(successCard).toBeVisible({ timeout: 30000 });

  });

  test("form is keyboard navigable & accessible", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.getByLabel("First Name *")).toBeFocused();
  });

  test("form submits successfully with all valid AU phone formats & no errors remain", async ({ page }) => {
    const onboarding = new OnboardingPage(page);

    for (const key of ["phoneAUS1", "phoneAUS2", "phoneAUS3", "phoneAUS4"]) {
      await page.reload();
      await fillAllValidExcept(page);
      await onboarding.phone.fill(VALID_INPUT[key]);
      await onboarding.submit();

      for (const m of [
        ERR.firstTooShort, ERR.lastTooShort, ERR.lastRequired,
        ERR.emailRequired, ERR.phoneInvalid, ERR.phoneRequired,
        ERR.stateRequired, ERR.genderRequired,
        ERR.dobRequired, ERR.dobFuture, ERR.dobTooYoung, ERR.dobTooOld,
        ERR.companyTooShort
      ]) {
        await expect(page.getByText(m)).toBeHidden();
      }
    }
  });
});
