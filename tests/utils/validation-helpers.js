import { expect } from "@playwright/test"

export const validateRequired = async ({
    profile,
    errorField,
    fieldLabel,
}) => {
    await profile.submitProfile();
    await expect(errorField).toContainText(`${fieldLabel} is required`);
}

export const validateMinTwoChars = async ({
    profile,
    field,
    errorField,
    fieldLabel,
}) => {
    await field.fill("A");
    await profile.submitProfile();
    await expect(errorField).toContainText(`${fieldLabel} must be at least 2 characters`);

    await field.fill("AB");
    await profile.submitProfile();
    await expect(errorField).not.toBeVisible();
}

export const validateSelectField = async ({
    profile,
    field,
    errorField,
    fieldLabel,
    optionLabel

}) => {
    await profile.submitProfile()
    await expect(errorField).toContainText(`Please select your ${fieldLabel}`)

    await field.click()
    await profile.selectOptionByLabel(optionLabel)
    await profile.submitProfile()
    await expect(errorField).not.toBeVisible()
}
