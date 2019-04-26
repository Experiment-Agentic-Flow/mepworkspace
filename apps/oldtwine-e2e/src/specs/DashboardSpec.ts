import { browser } from 'protractor'
import { LoginPage } from '../pageObjects/loginPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';

const loginPage = new LoginPage();
const params = browser.params;
const navigationHelper = new NavigationHelper();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();

const jsonDashboard = require('../testData/dashboardData.json')

describe("Verify Dashboard Page", () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it("Verify that the dashboard page is loaded", () => {
        expect(dashboardPage.dashboardHeader.getText()).toBe(jsonDashboard.dashboardheaders.english)
    })

    it("User should be able to navigate to admin portal from dashboard page", () => {
        navigationHelper.navigateToAdminPortal();
    })
})