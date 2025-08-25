export class WelcomeAboard {
    constructor(page) {
        this.page = page;

        this.welcomeAboard = page.getByRole("heading", {
            level: 2,
            name: "Welcome aboard!",
        });

        this.profileCreatedMessage = page.getByTestId("profileCreated");
    }
}
