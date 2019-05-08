import { browser } from 'protractor'
import { AdminDashboard } from '../pageObjects/adminDashboardPage'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'
import { UsersPage } from '../pageObjects/usersPage'
// import { CompanySettings } from '../pageObjects/CompanySettingsPage'
import { protractor } from 'protractor/built/ptor';
import { RolesPermissions } from '../pageObjects/rolesPermissionsPage';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../../../apps/oldtwine-e2e/globals';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { CompanyDivisions } from '../pageObjects/divisionsCompanySettingsPage';

const loginPage = new LoginPage();
const params = browser.params;
const dashboardPage = new DashboardPage();
const adminDashboard = new AdminDashboard();
const usersPage = new UsersPage();
// const companySettings = new CompanySettings();
const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const rolesPermissions = new RolesPermissions();
const companyDivisions = new CompanyDivisions();

const jsonAdminDashboard = require('../testData/adminDashboardData.json');
const jsonUsers = require('../testData/usersData.json');

describe("Verify Users page", () => {
    beforeEach(() => {
        common.Init();
    });

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed()).toBeTruthy();
    });

    it("User should be able to navigate to admin portal from dashboard page", () => {
        navigationHelper.navigateToAdminPortal();
    })

    it("User should be able to navigate to users page from admin dashboard", () => {
        navigationHelper.navigateToUsersPage();
    });

    it("Verify that the users list is sorted in ascending order based on name", () => {
        common.sortTable(usersPage.nameList, usersPage.nameColumnHeader)
    });

    it("Verify that the users list is sorted in descending order based on name", () => {
        common.sortTable(usersPage.nameList, usersPage.nameColumnHeader, "des")
    });

    it("Verify that the users list is sorted in ascending order based on email", () => {
        common.sortTable(usersPage.emailList, usersPage.emailColumnHeader)
    });

    it("Verify that the users list is sorted in descending order based on email", () => {
        common.sortTable(usersPage.emailList, usersPage.emailColumnHeader, "des")
    });

    it("Verify that the users list is sorted in ascending order based on role", () => {
        common.sortTable(usersPage.roleList, usersPage.roleColumnHeader)
    });

    it("Verify that the users list is sorted in descending order based on role", () => {
        common.sortTable(usersPage.roleList, usersPage.roleColumnHeader, "des")
    });

    it("Verify that the users list is sorted in ascending order based on division", () => {
        common.sortTable(usersPage.divisionList, usersPage.divisionColumnHeader)
    });

    it("Verify that the users list is sorted in descending order based on division", () => {
        common.sortTable(usersPage.divisionList, usersPage.divisionColumnHeader, "des")
    });

    it("Verify that the users list is sorted in ascending order based on date added", () => {
        common.sortTable(usersPage.dateList, usersPage.dateAddedColumnHeader)
    });

    it("Verify that the users list is sorted in descending order based on date added", () => {
        common.sortTable(usersPage.dateList, usersPage.dateAddedColumnHeader, "des")
    });

    it("Verify that when an assigned role combo-box has focus respective combo-box should change to display its focused state", () => {
        usersPage.validateComboBoxUXInFocusedState(usersPage.dateAddedColumnHeader, usersPage.assignedRoleComboBox1);
    })

    it("Verify that when an assigned role combo-box of a user is focused respective line item should change to display its edit mode", () => {
        usersPage.validateUXOfLineItemInEditMode(usersPage.assignedRoleComboBox1, usersPage.usersLineItem1);
    })

    it("Verify that drop down list is displayed when user clicks on the assigned role drop down", () => {
        browser.actions().mouseMove(usersPage.assignedRoleComboBox1).perform();
        common.clickOnElement(usersPage.assignedRoleComboBox1);
        browserWaitHelper.waitForElement(usersPage.assignedRoleDropDownList1);
        common.clickOnElement(usersPage.assignedRoleComboBox1);
    })

    it("Verify that the list of roles displayed in the roles drop down list matches the list of available roles in R & P page", () => {
        usersPage.compareAssignedRoleDropDownlistItemsWithAvailableRoles();
        common.clickOnElement(usersPage.assignedRoleComboBox1);
    })

    it("Verify that the list items are displayed in ascending order in the assigned role drop down list", () => {
        usersPage.validateOrderOfDropDownListItems(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDown1ListItems);
    })

    it("Verify that pressing enter key when assigned role combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(usersPage.dateAddedColumnHeader, protractor.Key.ENTER, usersPage.assignedRoleDropDownList1);
    })

    it("Verify that pressing space-bar key when assigned role combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(usersPage.dateAddedColumnHeader, protractor.Key.SPACE, usersPage.assignedRoleDropDownList1);
    })

    it("Verify that clicking on a assigned role combo-box should open the drop down list if it is closed and close the drop down list if it is open", () => {
        common.clickOnComboBoxToOpenOrCloseDropDownList(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDownList1);
    })

    it("Verify that clicking outside the assigned role drop down list should close the respective drop down list", () => {
        common.clickAwayFromDropDownListtoCloseDropDownlist(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDownList1, adminDashboard.adminPortalHeader);
    })

    it("Pressing tab key when an assigned role drop down list is displayed should shift focus to next focusable element in the page and drop down list should get closed", () => {
        usersPage.shiftingFocusFromCombooBoxClosesDropDownList(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDownList1);
    })

    it("Verify that pressing arrow down key when an assigned role combo-box has focus opens the drop down list", () => {
        usersPage.dateAddedColumnHeader.sendKeys(protractor.Key.TAB)
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
        browserWaitHelper.waitForElement(usersPage.assignedRoleDropDownList1);
        common.clickOnElement(usersPage.assignedRoleComboBox1);
    })

    it("Verify that the user is able to navigate through the assigned role drop down list item using keyboard navigations keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDown1ListItems);
        common.clickOnElement(usersPage.assignedRoleComboBox1);
    })

    it("Verify that the user should be able to edit the role assigned to a user", () => {
        usersPage.editUserProperty(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDown1ListItems);
    })

    it("Verify that the admin is able to assign the newly added role to a user", () => {
        usersPage.selectNewlyAddedRole();
    })

    it("Verify that the selected new role is populated in the assigned role combo box", () => {
        usersPage.assignedRoleComboBox1.getText().then((text) => {
            expect(text).toBe(MyGlobals.newlyAddedRole);
        })
    })

    it("Make sure that the lengthy role name gets truncated with ellipsis in the assigned role combo box", () => {
        expect(usersPage.assignedRoleComboBox1Truncation.getCssValue("text-overflow")).toBe(jsonUsers.css.textOverflow);
    })

    it("Make sure that the lengthy role name is not overlapped with the chevron down icon", () => {
        expect(usersPage.assignedRoleComboBox1Truncation.getCssValue("overflow")).toBe(jsonUsers.css.overflow);
    })

    it("Verify that the admin is able to assign desired role to the user", () => {
        usersPage.assignDesiredRoleOrDivisionToUser(usersPage.assignedRoleComboBox1, usersPage.assignedRoleDropDown1ListItems, "TWINE Viewer");
    })

    it("Verify that the user is able to delete the newly added role", () => {
        navigationHelper.navigateToRolesAndPermissionsPage();
        browser.refresh().then(() => {
            rolesPermissions.deleteNewlyAddedRole();
        })
    })

    it("Verify that the deleted role is not displayed in the assigned role drop down list", () => {
        navigationHelper.navigateToUsersPage();
        browser.refresh().then(() => {
            browser.sleep(3000)
            usersPage.verifyDeletedRoleIsNotDispalyedInRoleDropDownList();
        })
    })

    it("Verify that when a division combo-box has focus respective combo-box should change to display its focused state", () => {
        usersPage.validateComboBoxUXInFocusedState(usersPage.assignedRoleComboBox1, usersPage.divisionComboBox1);
    })

    it("Verify that when a division combo-box of a user is focused respective line item should change to display its edit mode", () => {
        usersPage.validateUXOfLineItemInEditMode(usersPage.divisionComboBox1, usersPage.usersLineItem1);
    })

    it("Verify that drop down list is displayed when user clicks on division drop down", () => {
        common.clickOnElement(usersPage.divisionComboBox1);
        browserWaitHelper.waitForElement(usersPage.divisionDropDownList1);
    })

    it("Verify that the list of divisions displayed in the divisions drop down list matches the list of available divisions in company settings page", () => {
        usersPage.compareDivisionDropDownListItemsWithAvailableDivisions();
    })

    it("Verify that the list items are displayed in ascending order in the division drop down list", () => {
        usersPage.validateOrderOfDropDownListItems(usersPage.divisionComboBox1, usersPage.divisionDropDown1ListItems);
    })

    it("Verify that pressing enter key when division combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(usersPage.assignedRoleComboBox1, protractor.Key.ENTER, usersPage.divisionDropDownList1);
    })

    it("Verify that pressing space-bar key when division combo-box has focus should open the drop down list if it is closed and close the dropdown if it is open", () => {
        common.validateKeyboardAccessibilityOfComboBox(usersPage.assignedRoleComboBox1, protractor.Key.SPACE, usersPage.divisionDropDownList1);
    })

    it("Verify that clicking on a division combo-box should open the drop down list if it is closed and close the drop down list if it is open", () => {
        common.clickOnComboBoxToOpenOrCloseDropDownList(usersPage.divisionComboBox1, usersPage.divisionDropDownList1);
    })

    it("Pressing tab key when an division drop down list is displayed should shift focus to next focusable element in the page and drop down list should get closed", () => {
        usersPage.shiftingFocusFromCombooBoxClosesDropDownList(usersPage.divisionComboBox1, usersPage.divisionDropDownList1);
    })

    it("Verify that clicking outside the division drop down list should close the respective drop down list", () => {
        common.clickAwayFromDropDownListtoCloseDropDownlist(usersPage.divisionComboBox1, usersPage.divisionDropDownList1, adminDashboard.adminPortalHeader);
    })

    it("Verify that pressing arrow down key when a division combo-box has focus opens the drop down list", () => {
        usersPage.assignedRoleComboBox1.sendKeys(protractor.Key.TAB)
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ARROW_DOWN);
        browserWaitHelper.waitForElement(usersPage.divisionDropDownList1);
        common.clickOnElement(usersPage.divisionComboBox1);
    })

    it("Verify that the user is able to navigate through the division drop down list item using keyboard navigations keys", () => {
        common.accessingDropDownListItemsUsingArrowKeys(usersPage.divisionComboBox1, usersPage.divisionDropDown1ListItems);
        common.clickOnElement(usersPage.divisionComboBox1);
    })

    it("Verify that the user should be able to edit the division assigned to a user", () => {
        usersPage.editUserProperty(usersPage.divisionComboBox1, usersPage.divisionDropDown1ListItems);
    })

    it("Verify that the admin is able to assign the newly added division to a user", () => {
        navigationHelper.navigateToCompanySettingsPage();
        companyDivisions.clickOnAddButton();
        companyDivisions.addNewDivision();
        usersPage.selectNewlyAddedDivision();
    })

    it("Verify that the selected new division is populated in the division drop down", () => {
        usersPage.divisionComboBox1.getText().then((text) => {
            expect(text).toBe(MyGlobals.newlyAddedDivision);
        })
    })

    it("Make sure that the lengthy division name gets truncated with ellipsis in the division combo box", () => {
        expect(usersPage.divisionComboBox1Truncation.getCssValue("text-overflow")).toBe(jsonUsers.css.textOverflow);
    })

    it("Make sure that the lengthy division name is not overlapped with the chevron down icon", () => {
        expect(usersPage.divisionComboBox1Truncation.getCssValue("overflow")).toBe(jsonUsers.css.overflow);
    })

    it("Verify that the admin is able to assign desired division to the user", () => {
        usersPage.assignDesiredRoleOrDivisionToUser(usersPage.divisionComboBox1, usersPage.divisionDropDown1ListItems, "Corporate Headquarters");
    })

    it("Verify that the user is able to delete the newly added division", () => {
        navigationHelper.navigateToCompanySettingsPage();
        browser.refresh().then(() => {
            companyDivisions.deleteNewlyAddedDivision();
        })
    })

    it("Verify that the deleted division is not displayed in the division drop down list", () => {
        navigationHelper.navigateToUsersPage();
        browser.refresh().then(() => {
            browser.sleep(3000)
            usersPage.verifyDeletedDivisionIsNotDispalyedInDivisionDropDownList();
        })
    })
});