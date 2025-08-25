import { test, expect } from "@playwright/test"
import { ProfilePage } from "./pages/profile-page"
import { WelcomeAboard } from "./pages/welcome-aboard-page"
import * as ValidationHelper from "./utils/validation-helpers"

test.describe("Onboarding Form", () => {
  let profile, welcome

  test.beforeEach(async ({ page }) => {
    profile = new ProfilePage(page)
    welcome = new WelcomeAboard(page)
    await page.goto("/")
  })

  test("should display all form fields", async () => {
    await expect(profile.firstName).toBeVisible()
    await expect(profile.lastName).toBeVisible()
    await expect(profile.emailAddress).toBeVisible()
    await expect(profile.phoneNumber).toBeVisible()
    await expect(profile.state).toBeVisible()
    await expect(profile.gender).toBeVisible()
    await expect(profile.dateOfBirth).toBeVisible()
    await expect(profile.company).toBeVisible()
    await expect(profile.completeProfile).toBeVisible()
  })

  test("should display welcome message on valid form submission", async () => {
    const thisYear = new Date().getFullYear()
    const validDob = `${thisYear - 15}-12-01`

    const validForm = {
      firstName: "Jane",
      lastName: "Doe",
      email: "jane.doe@mycompany.com",
      phone: "0412345678",
      state: "Australian Capital Territory",
      gender: "Female",
      dob: validDob,
      company: "My Company"
    }

    await profile.firstName.fill(validForm.firstName)
    await profile.lastName.fill(validForm.lastName)
    await profile.emailAddress.fill(validForm.email)
    await profile.phoneNumber.fill(validForm.phone)
    await profile.state.click()
    await profile.selectOptionByLabel(validForm.state)
    await profile.gender.click()
    await profile.selectOptionByLabel(validForm.gender)
    await profile.dateOfBirth.fill(validForm.dob)
    await profile.company.fill(validForm.company)
    await profile.submitProfile()

    await expect(welcome.welcomeAboard).toBeVisible({ timeout: 30000 })
    await expect(welcome.profileCreatedMessage).toBeVisible()
  })

  test("should validate first name input (required, minimum 2 characters)", async () => {
    const error = profile.firstNameError
    const fieldLabel = "First name"

    await ValidationHelper.validateRequired({
      profile: profile,
      errorField: error,
      fieldLabel: fieldLabel
    })

    await ValidationHelper.validateMinTwoChars({
      profile: profile,
      field: profile.firstName,
      errorField: error,
      fieldLabel: fieldLabel
    })
  })

  test("should validate last name field (required, minimum 2 characters)", async () => {
    const error = profile.lastNameError
    const fieldLabel = "Last name"

    await ValidationHelper.validateRequired({
      profile: profile,
      errorField: error,
      fieldLabel: fieldLabel
    })

    await ValidationHelper.validateMinTwoChars({
      profile: profile,
      field: profile.lastName,
      errorField: error,
      fieldLabel: fieldLabel
    })
  })

  test("should validate email field (required, valid email format)", async () => {
    const error = profile.emailError

    await ValidationHelper.validateRequired({
      profile: profile,
      errorField: error,
      fieldLabel: "Email"
    })

    await profile.emailAddress.fill("abc@123.com")
    await profile.submitProfile()
    await expect(error).not.toBeVisible()
  })

  test("should validate phone number input (required, valid Australian format)", async () => {
    const field = profile.phoneNumber
    const error = profile.phoneError

    await ValidationHelper.validateRequired({
      profile: profile,
      errorField: profile.phoneError,
      fieldLabel: "Phone number"
    })

    await field.fill("A")
    await profile.submitProfile()
    await expect(error).toContainText("Please enter a valid Australian phone number")

    await field.fill("0412345678")
    await profile.submitProfile()
    await expect(error).not.toBeVisible()

    await field.fill("+61412345678")
    await profile.submitProfile()
    await expect(error).not.toBeVisible()
  })


  test("should validate state dropdown (required, valid selection)", async () => {
    await ValidationHelper.validateSelectField({
      profile: profile,
      field: profile.state,
      errorField: profile.stateError,
      fieldLabel: "state",
      optionLabel: "Victoria"
    })
  })

  test("should validate gender dropdown (required, valid selection)", async () => {
    await ValidationHelper.validateSelectField({
      profile: profile,
      field: profile.gender,
      errorField: profile.genderError,
      fieldLabel: "gender",
      optionLabel: "Male"
    })
  })

  test('should validate date of birth field', async () => {
    const error = profile.dateOfBirthError
    const today = new Date()
    const thisYear = today.getFullYear()
    const todayFormatted = today.toISOString().split('T')[0]

    const testCases = [
      {
        label: 'invalid date',
        value: '0001-01-01',
        expectedError: 'Please enter a valid date of birth'
      },
      {
        label: 'future date',
        value: `${thisYear + 1}-01-01`,
        expectedError: 'Date of birth cannot be in the future'
      },
      {
        label: 'younger than 13yo',
        value: todayFormatted,
        expectedError: 'You must be at least 13 years old'
      },
      {
        label: 'older than 120yo',
        value: `${thisYear - 121}-01-01`,
        expectedError: 'Please enter a valid date of birth'
      },
      {
        label: 'between 13 and 120yo',
        value: `${thisYear - 15}-01-01`,
        expectedError: null
      }
    ]

    await ValidationHelper.validateRequired({
      profile: profile,
      errorField: profile.dateOfBirthError,
      fieldLabel: "Date of birth"
    })

    for (const { label, value, expectedError } of testCases) {
      await profile.dateOfBirth.fill(value)
      await profile.submitProfile()

      if (expectedError) {
        await expect(error, `Testcase scenario: ${label}`).toContainText(expectedError)
      } else {
        await expect(error, `Testcase scenario: ${label}`).not.toBeVisible()
      }
    }
  })

  test("should validate company field (optional, minimum 2 characters if provided)", async () => {
    const error = profile.companyError

    await profile.submitProfile()
    await expect(error).not.toBeVisible()

    await ValidationHelper.validateMinTwoChars({
      profile: profile,
      field: profile.company,
      errorField: error,
      fieldLabel: "Company name"
    })
  })
})
