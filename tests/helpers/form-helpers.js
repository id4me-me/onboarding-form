import { expect } from "@playwright/test";
import { OnboardingPage } from "../onboarding-page.js";

//valid test data
export const VALID_INPUT = {
    firstName: "Test",
    lastName: "User",
    email: "test.user@testmail.com",
    phoneAUS1: "0412 345 678",
    phoneAUS2: "+61 412 345 678",
    phoneAUS3: "0412345678",
    phoneAUS4: "+61412345678",
    state: "Victoria",
    gender: "Female",
    company: "id4me",
};

//validation error messages
export const ERR = {
    firstTooShort: /First name must be at least 2 characters/i,
    firstRequired: /First name is required/i,
    lastTooShort: /Last name must be at least 2 characters/i,
    lastRequired: /Last name is required/i,
    emailRequired: /Email is required/i,
    emailInvalid: /Please enter a valid email address/i,
    phoneRequired: /Phone number is required/i,
    phoneInvalid: /Please enter a valid Australian phone number/i,
    stateRequired: /Please select your state/i,
    genderRequired: /Please select your gender/i,
    dobRequired: /Date of birth is required/i,
    dobTooYoung: /You must be at least 13 years old/i,
    dobTooOld: /Please enter a valid date of birth/i,
    dobFuture: /Date of birth cannot be in the future/i,
    companyTooShort: /Company name must be at least 2 characters/i,
};

//date to string format DD/MM/YYYY
export function ddmmyyyy(d) {
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
}

//date to string format YYYY-MM-DD
export function ymdLocal(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

//date N years ago
export function dateYearsAgo(years) {
    const d = new Date();
    d.setFullYear(d.getFullYear() - years);
    return d;
}

//date N years ago, minus one extra day
export function dateYearsAgoLoose(years) {
    const d = new Date();
    d.setFullYear(d.getFullYear() - years);
    d.setDate(d.getDate() - 1);
    return d;
}

export async function setDOB(page, dateObj) {
    const dob = page.getByLabel("Date of Birth *");
    await dob.evaluate(el => el.removeAttribute?.("readonly"));
    const type = (await dob.getAttribute("type")) || "";
    const value = type.toLowerCase() === "date" ? ymdLocal(dateObj) : ddmmyyyy(dateObj);
    await dob.fill(value);
    await dob.blur();
}

// Check if a field is invalid by multiple validation methods
export async function isInvalid(page, locator, texts = []) {
    const nativeInvalid = await locator.evaluate(el => !!el.willValidate && !el.checkValidity());
    const ariaInvalid = (await locator.getAttribute("aria-invalid")) === "true";

    const nearbyError = await locator.evaluate(el => {
        let n = el;
        for (let i = 0; i < 8 && n; i++) {
            const err = n.querySelector(".text-destructive,[role='alert'],[data-error]");
            if (err) {
                const s = window.getComputedStyle(err);
                if (s && s.display !== "none" && s.visibility !== "hidden" && err.offsetParent !== null) {
                    return true;
                }
            }
            n = n.parentElement;
        }
        return false;
    });

    let textVisible = false;
    for (const t of texts) {
        const node = page.getByText(t, { exact: false });
        if (await node.isVisible().catch(() => false)) { textVisible = true; break; }
    }
    return nativeInvalid || ariaInvalid || nearbyError || textVisible;
}

//checks that a field is valid with no errors visible
export async function expectInputValid(page, locator, relatedErrorTexts = []) {
    const nativeValid = await locator.evaluate(el => !el.willValidate || el.checkValidity());
    const ariaValid = (await locator.getAttribute("aria-invalid")) !== "true";
    let relatedTextVisible = false;
    for (const t of relatedErrorTexts) {
        const node = page.getByText(t, { exact: false });
        if (await node.isVisible().catch(() => false)) { relatedTextVisible = true; break; }
    }
    expect(nativeValid && ariaValid && !relatedTextVisible).toBeTruthy();
}

//opens the state or gender dropdown to select
export async function chooseFromSelect(page, which, optionText) {
    const onboarding = new OnboardingPage(page);
    const trigger = which === "state" ? onboarding.stateTrigger : onboarding.genderTrigger;
    await expect(trigger).toBeVisible();
    await trigger.scrollIntoViewIfNeeded();
    await trigger.click();
    const content = onboarding.selectContent;
    await expect(content).toBeVisible();
    await content.locator('[data-slot="select-item"]', { hasText: optionText }).first().click();
}

//fill valid data
export async function fillAllValidExcept(page, except = {}) {
    const onboarding = new OnboardingPage(page);

    if (!except.first) await onboarding.firstName.fill(VALID_INPUT.firstName);
    if (!except.last) await onboarding.lastName.fill(VALID_INPUT.lastName);
    if (!except.email) await onboarding.email.fill(VALID_INPUT.email);
    if (!except.phone) await onboarding.phone.fill(VALID_INPUT.phoneAUS1);
    if (!except.state) await chooseFromSelect(page, "state", VALID_INPUT.state);
    if (!except.gender) await chooseFromSelect(page, "gender", VALID_INPUT.gender);
    if (!except.dob) await setDOB(page, dateYearsAgo(25));
    if (!except.company) await onboarding.company.fill(VALID_INPUT.company);
}
