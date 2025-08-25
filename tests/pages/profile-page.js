export class ProfilePage {
  constructor(page) {
    this.page = page;

    this.firstName = page.getByLabel("First Name *");
    this.lastName = page.getByLabel("Last Name *");
    this.emailAddress = page.getByLabel("Email Address *");
    this.phoneNumber = page.getByLabel("Phone Number *");
    this.phoneNumberFormat = page.getByText("Format: +61 4XX XXX XXX or 04XX XXX XXX");
    this.state = page.getByLabel("State *");
    this.gender = page.getByLabel("Gender *");
    this.dateOfBirth = page.getByLabel("Date of Birth *");
    this.company = page.getByLabel("Company (Optional)");
    this.completeProfile = page.getByRole("button", { name: "Complete Profile" });

    this.firstNameError = page.getByTestId("firstNameError");
    this.lastNameError = page.getByTestId("lastNameError");
    this.emailError = page.getByTestId("emailError");
    this.phoneError = page.getByTestId("phoneError");
    this.stateError = page.getByTestId("locationError");
    this.genderError = page.getByTestId("genderError");
    this.dateOfBirthError = page.getByTestId("dobError");
    this.companyError = page.getByTestId("companyError");
  }

  async selectOptionByLabel(option) {
    await this.page.getByRole("option", { exact: true, name: option }).click();
  }

  async submitProfile() {
    await this.completeProfile.click();
  }
}
