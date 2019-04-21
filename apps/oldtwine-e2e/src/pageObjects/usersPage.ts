import { element, by, browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { RolesPermissions } from "./rolesPermissionsPage";
// import { CompanySettings } from "./CompanySettingsPage";
import { NavigationHelper } from "../utils/navigationHelper.util";
import { Common } from "../utils/common.util";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { CompanyDivisions } from "./divisionsCompanySettingsPage";


const common = new Common();
const navigationHelper = new NavigationHelper();
const browserWaitHelper = new BrowserWaitHelper();
const rolesPermissions = new RolesPermissions();
// const companySettings = new CompanySettings();
const companyDivisions = new CompanyDivisions();


const jsonUsers = require('../testData/usersData.json');

export class UsersPage {

    icFilter = element(by.className("icon-button centerVertical")).element(by.css("div mat-icon"));
    ampButton = element(by.css("primary-button[text='ACCOUNT MANAGEMENT PORTAL'] button"));
    nameColumnHeader = element(by.css("sorting-column-header[id='column-header-name'] div"));
    emailColumnHeader = element(by.css("sorting-column-header[id='column-header-email'] div"));
    roleColumnHeader = element(by.css("sorting-column-header[id='column-header-role'] div"));
    divisionColumnHeader = element(by.css("sorting-column-header[id='column-header-division'] div"));
    dateAddedColumnHeader = element(by.css("sorting-column-header[id='column-header-date-added'] div"));
    nameList = element.all(by.css("div[class='useEllipses'] h4"));
    emailList = element.all(by.css("div[class='profile-card-container'] div:nth-child(2) h4"));
    roleList = element.all(by.css("span[class='selectedText-Dropdwn role'] span:nth-child(2)"));
    divisionList = element.all(by.css("span[class='selectedText-Dropdwn role'] span:nth-child(1)"));
    dateList = element.all(by.css("div.list.profile > div.container > div > div > div:nth-child(5)"));
    usersLineItem1 = element(by.css(".list.profile > div.container > div:nth-child(1)"));
    assignedRoleComboBox1 = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div"));
    assignedRoleComboBox = element.all(by.css(".list.profile > div.container > div > div > div:nth-child(3) > div > combo-box > div"))
    assignedRoleDropDownList1 = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div > div:nth-child(2)"));
    assignedRoleDropDown1ListItems = element.all(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div > div:nth-child(2) > div > span:nth-child(2)"));
    divisionComboBox1 = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div"));
    divisionDropDownList1 = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div > div:nth-child(2)"));
    divisionDropDown1ListItems = element.all(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div > div:nth-child(2) > div  > span"));
    assignedRoleComboBox1Truncation = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div > div:nth-child(1) > div:nth-child(1)"))
    divisionComboBox1Truncation = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(4) > div > combo-box > div > div:nth-child(1) > div:nth-child(1)"))
    usersPageSnackbar = element(by.css("tr td[class='snacktext']"));
    userNameFirstUser = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(1) > h4"));
    userRoleFirstUser = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div > div > div > span > span"));
    userpageAdminNameList = element.all(by.xpath("//span[@class='selected-Text' and @title='TWINE Admin']/ancestor::div/div[@class='useEllipses']/h4"));
    userpageAdminEmailList = element.all(by.xpath("//span[@class='selected-Text' and @title='TWINE Admin']/ancestor::div/div[@class='link useEllipses']/h4"));
    adminRoleFirstUser = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div > div:nth-child(2) > div > span[title='TWINE Admin']"));
    viewerRoleFirstUser = element(by.css(".list.profile > div.container > div:nth-child(1) > div > div:nth-child(3) > div > combo-box > div > div:nth-child(2) > div > span[title='TWINE Viewer']"));

    //Method to retrieve available role suggestions from assigned role drop down list
    retrieveassignedRoleDropDownListItems(): any {
        const arr = [];
        browser.sleep(3000)
        common.clickOnElement(this.assignedRoleComboBox1);
        this.assignedRoleDropDown1ListItems.each((role) => {
            browser.actions().mouseMove(role).perform();
            role.getAttribute("title").then((roleName) => {
                const roleUpperCase = roleName.toUpperCase();
                arr.push(roleUpperCase);
                MyGlobals.assignedRoleDropDownListItems = arr.sort()
            })
        })
        return MyGlobals.assignedRoleDropDownListItems;
    }

    //Method to verify that the assigned role drop down list doesn't contain deleted role
    verifyDeletedRoleIsNotDispalyedInRoleDropDownList(): any {
        const arr = [];
        browser.sleep(5000)
        common.clickOnElement(this.assignedRoleComboBox1);
        this.assignedRoleDropDown1ListItems.each((role) => {
            browser.actions().mouseMove(role).perform();
            role.getAttribute("title").then((roleName) => {
                const roleUpperCase = roleName.toUpperCase();
                arr.push(roleUpperCase);
                MyGlobals.assignedRoleDropDownListItems = arr.sort()
            })
        }).then(() => {
            expect(MyGlobals.assignedRoleDropDownListItems).not.toContain(MyGlobals.newlyAddedRole)
        })
    }

    //Method to verify that the division drop down list doesn't contain deleted division
    verifyDeletedDivisionIsNotDispalyedInDivisionDropDownList(): any {
        const arr = [];
        browser.sleep(3000)
        common.clickOnElement(this.divisionComboBox1);
        this.divisionDropDown1ListItems.each((division) => {
            browser.actions().mouseMove(division).perform();
            division.getAttribute("title").then((divisionName) => {
                const divisionUpperCase = divisionName.toUpperCase();
                arr.push(divisionUpperCase);
                MyGlobals.divisionDropDownListItems = arr.sort()
            })
        }).then(() => {
            expect(MyGlobals.divisionDropDownListItems).not.toContain(MyGlobals.newlyAddedDivision)
        })
    }

    //Method to retrieve available divisions from division drop down list
    retrieveDivisionDropDownListItems(): any {
        const arr = [];
        browser.sleep(3000)
        common.clickOnElement(this.divisionComboBox1);
        this.divisionDropDown1ListItems.each((division) => {
            browser.actions().mouseMove(division).perform();
            division.getAttribute("title").then((divisionName) => {
                const divisionUpperCase = divisionName.toUpperCase();
                arr.push(divisionUpperCase);
                MyGlobals.divisionDropDownListItems = arr.sort()
            })
        })
        return MyGlobals.divisionDropDownListItems;
    }

    //Method to verify that the list of roles displayed in the assigned roles drop down list matches the list of available roles in R & P page
    compareAssignedRoleDropDownlistItemsWithAvailableRoles(): any {
        navigationHelper.navigateToRolesAndPermissionsPage();
        rolesPermissions.retrieveAvailableListOfRoles();
        navigationHelper.navigateToUsersPage();
        this.retrieveassignedRoleDropDownListItems();
        expect(MyGlobals.rolesList).toEqual(MyGlobals.assignedRoleDropDownListItems);
    }

    //Method to verify that the list of divisions displayed in the division drop down list matches the list of available divisions in company settings page
    compareDivisionDropDownListItemsWithAvailableDivisions(): void {
        navigationHelper.navigateToCompanySettingsPage();
        companyDivisions.retrieveAvailableListOfDivisions();
        navigationHelper.navigateToUsersPage();
        this.retrieveDivisionDropDownListItems();
        expect(MyGlobals.divisionsList).toEqual(MyGlobals.divisionDropDownListItems);
    }

    //Method to validate whether the assigned role drop down list items are displayed in ascending order or not
    validateOrderOfDropDownListItems(comboBox, dropDownListItems): void {
        common.clickOnElement(comboBox);
        common.retrieveDefaultOrder(dropDownListItems);
        common.sortAsc(dropDownListItems);
        common.clickOnElement(comboBox);
    }

    //Pressing tab key when a drop down list is open shifts focus to next focusable element in the page and simultaeneously drop down list gets closed
    shiftingFocusFromCombooBoxClosesDropDownList(comboBox, dropDownList): void {
        common.clickOnElement(comboBox);
        browserWaitHelper.waitForElement(dropDownList);
        browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
        browserWaitHelper.waitForInvisibilityOfElement(dropDownList);
    }

    //Method to validate the colour of the combo box in focused state
    validateComboBoxUXInFocusedState(previousFocusableElement, comboBox): void {
        previousFocusableElement.sendKeys(protractor.Key.TAB);
        comboBox.getCssValue("background-color").then((bgColour) => {
            expect(bgColour).toBe(jsonUsers.backgroundColours.comboBox);
        })
    }

    //Method to validate the UX of the line item which is in edit mode
    validateUXOfLineItemInEditMode(comboBox, lineItem): void {
        common.clickOnElement(comboBox);
        comboBox.getCssValue("background-color").then((bgColour) => {
            expect(bgColour).toBe(jsonUsers.backgroundColours.comboBox);
        })
        lineItem.getCssValue("background-color").then((bgColour) => {
            expect(bgColour).toBe(jsonUsers.backgroundColours.lineItemEditMode);
        })
        common.clickOnElement(comboBox);
    }

    //Method to validate that the user is able to edit the user properties and ensure the presence of snackbar upon editing a user property
    editUserProperty(comboBox, dropDownListItems): void {
        comboBox.getText().then((actual) => {
            common.clickOnElement(comboBox);
            dropDownListItems.each((item) => {
                item.getText().then((itemToBeSelected) => {
                    item.click().then(() => {
                        if (actual !== itemToBeSelected) {
                            browserWaitHelper.waitForTextToBePresentInElement(this.usersPageSnackbar, "User successfully updated");
                            browser.sleep(5000);
                        }
                        comboBox.getText().then((selectedItem) => {
                            expect(selectedItem).toBe(itemToBeSelected)
                            comboBox.click();
                        })
                    })
                })
            })
            common.clickOnElement(comboBox);
        })
    }

    //Method to ensure that the user is able to select newly added role from the assigned role drop down list
    async selectNewlyAddedRole(): Promise<void> {
        navigationHelper.navigateToUsersPage();
        browser.sleep(3000)
        common.clickOnElement(this.assignedRoleComboBox1);
        this.assignedRoleDropDown1ListItems.each((item) => {
            browser.actions().mouseMove(item).perform()
            item.getText().then((txt) => {
                if (txt === MyGlobals.newlyAddedRole) {
                    item.click().then(() => {
                        this.assignedRoleComboBox1.getText().then((selectedRole) => {
                            expect(selectedRole).toBe(MyGlobals.newlyAddedRole)
                        })
                    })
                }
            })
        })
    }

    //Method to ensure that the user is able to select newly added division from the division drop down list
    async selectNewlyAddedDivision(): Promise<void> {
        navigationHelper.navigateToUsersPage();
        browser.sleep(3000);
        common.clickOnElement(this.divisionComboBox1);
        this.divisionDropDown1ListItems.each((item) => {
            browser.actions().mouseMove(item).perform()
            item.getText().then((txt) => {
                if (txt === MyGlobals.newlyAddedDivision) {
                    item.click().then(() => {
                        this.divisionComboBox1.getText().then((selectedDivision) => {
                            expect(selectedDivision).toBe(MyGlobals.newlyAddedDivision)
                        })
                    })
                }
            })
        })
    }

    //Method to assign desired role or division to an user
    assignDesiredRoleOrDivisionToUser(comboBox, dropDownListItems, desiredRoleOrDivisionName): void {
        common.clickOnElement(comboBox);
        dropDownListItems.each((item) => {
            browser.actions().mouseMove(item).perform()
            item.getText().then((txt) => {
                if (txt === desiredRoleOrDivisionName) {
                    item.click();
                }
            })
        }).then(() => {
            comboBox.getText().then((selectedRole) => {
                expect(selectedRole).toBe(desiredRoleOrDivisionName);
                browserWaitHelper.waitForElement(this.usersPageSnackbar);
            })
        })
    }
}