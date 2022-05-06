import { browser } from 'protractor';
import { Administrators } from '../pageObjects/administratorsCompanySettingsPage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'

const jsonadministrators = require('../testData/administratorsCompanySettingsData.json');
const browserWaitHelper = new BrowserWaitHelper()
const navigationHelper = new NavigationHelper();
const administrators = new Administrators();
const loginPage = new LoginPage();
const params = browser.params;
const dashboardPage = new DashboardPage();

describe('Verify Company settings administrator functionalities', () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    });

    it("User should be able to navigate to admin portal from dashboard page", () => {
        navigationHelper.navigateToAdminPortal();
    });

    it("User should be able to navigate to company settings page from admin portal", () => {
        navigationHelper.navigateToCompanySettingsPage();
    });

    it('Verify the Company settings Administrators header is displayed', () => {
        expect(administrators.administratorsHeader.getText()).toBe(jsonadministrators.administrators.administratorsHeader);
    });

    it('Verify user avatar is displayed for all the admins in Administrators layout', () => {
        expect(administrators.administratorsUserAvatar.isDisplayed()).toBeTruthy();
    });

    it('Verify email Icon is displayed for all the admins in Administrators layout', () => {
        expect(administrators.administratorsMailIcon.isDisplayed()).toBeTruthy();
    });

    it('Verify on hover scroll bar is displayed on placing mouse over the Administrators layout', () => {
        expect(administrators.administratorsScrollBar.getCssValue("overflow-y")).toBe(jsonadministrators.administrators.OverflowY);
    });

    it('Verify the administrators list after changing role of a single user in users page', () => {
        administrators.verifyAdministratorsListAfterChangingRoleOfAUser();
    })

    it('Verify that the names of all the users those who were marked as admin in users page is populated in administrators section', () => {
        administrators.compareUsersPageAdminNamesWithAdministratorsNamelist();
    })

    it('Verify that the email ids of all the users those who were marked as admin in users page is populated in administrators section', () => {
        administrators.compareUsersPageAdminEmailsWithAdministratorsEmailslist();
    })

    it('Verify the administrators list after changing role of a single user in users page', () => {
        administrators.verifyAdministratorsListAfterChangingRoleOfAUser();
    })
})