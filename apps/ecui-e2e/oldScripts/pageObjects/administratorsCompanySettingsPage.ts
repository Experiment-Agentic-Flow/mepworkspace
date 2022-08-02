import { browser, by, element } from 'protractor';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { Common } from '../utils/common.util';
import { MyGlobals } from '../../globals';
import { UsersPage } from './usersPage';

const userpage = new UsersPage();
const navigationHelper = new NavigationHelper();
const jsonadministrators = require('../testData/administratorsCompanySettingsData.json');
const common = new Common();
const userpageAdminList = [];
const companysettingpageAdminList = [];
const administratorsNameList = [];
const userpageAdminEmailList = [];
const companysettingpageAdminEmailList = [];

export class Administrators {
    administratorsScrollBar = element(by.id("administrators-scroll-bar"));
    administratorsHeader = element(by.id("administrators-label"));
    administratorsUserAvatar = element.all(by.css("tr[style='border-bottom-style: solid; border-bottom-width: thin; border-bottom-color: lightgrey; border-top-style: solid; border-top-width: thin; border-top-color: lightgrey;'] > td:nth-child(1) > user-avatar > div"));
    administratorsUserName = element.all(by.css("tr[style='border-bottom-style: solid; border-bottom-width: thin; border-bottom-color: lightgrey; border-top-style: solid; border-top-width: thin; border-top-color: lightgrey;'] > td:nth-child(2)"));
    administratorsMailIcon = element.all(by.css("tr[style='border-bottom-style: solid; border-bottom-width: thin; border-bottom-color: lightgrey; border-top-style: solid; border-top-width: thin; border-top-color: lightgrey;'] > td:nth-child(3) > mat-icon"));
    administratorsEmailId = element.all(by.css("tr[style='border-bottom-style: solid; border-bottom-width: thin; border-bottom-color: lightgrey; border-top-style: solid; border-top-width: thin; border-top-color: lightgrey;'] > td:nth-child(4)"));

    //Method to retrieve the role of the first user populated in the users page
    getFirstUserName(): any {
        userpage.userNameFirstUser.getText().then((userNameText) => {
            MyGlobals.firstUserNameUsersPage = userNameText;
        })
    }

    //Method to retrieve the role of the first user populated in the users page
    getFirstUserRole(): any {
        userpage.userRoleFirstUser.getText().then((userRoleText) => {
            MyGlobals.firstUserRoleUserPage = userRoleText;
        })
    }

    // Method to verify that the user who was given admin access in the users page is populated in the administrators list
    verifyNewlyAddedAdminIsPopulated(): void {

        navigationHelper.navigateToCompanySettingsPage();
        browser.navigate().refresh();
        browser.sleep(3000);
        this.administratorsUserName.each((item) => {
            browser.actions().mouseMove(item).perform();
            item.getText().then((txt) => {
                administratorsNameList.push(txt)
            })
        }).then(() => {
            expect(administratorsNameList).toContain(MyGlobals.firstUserNameUsersPage);
        })

    }

    // Method to verify that the user whose admin access is withdrawn in the users page is not populated in the administrators list
    verifyRemovedAdminIsNotPopulated(): void {
        navigationHelper.navigateToCompanySettingsPage();
        browser.navigate().refresh();
        browser.sleep(3000);
        this.administratorsUserName.each((item) => {
            browser.actions().mouseMove(item).perform()
            item.getText().then((txt) => {
                administratorsNameList.push(txt)
            })
        }).then(() => {
            expect(administratorsNameList).not.toContain(MyGlobals.firstUserNameUsersPage);
        })
    }


    // Method to change the role of user to twine admin or viewer based on their existing role
    verifyAdministratorsListAfterChangingRoleOfAUser(): any {
        navigationHelper.navigateToUsersPage();
        browser.navigate().refresh();
        browser.sleep(8000).then(() => {
            this.getFirstUserRole();
            this.getFirstUserName();
            browser.sleep(3000).then(() => {
                if (MyGlobals.firstUserRoleUserPage !== "TWINE Admin") {
                    common.clickOnElement(userpage.assignedRoleComboBox1);
                    browser.actions().mouseMove(userpage.adminRoleFirstUser).perform();
                    userpage.adminRoleFirstUser.click().then(() => {
                        browser.sleep(4000);
                        this.verifyNewlyAddedAdminIsPopulated();
                    })
                }
                else if (MyGlobals.firstUserRoleUserPage === "TWINE Admin") {
                    common.clickOnElement(userpage.assignedRoleComboBox1);
                    browser.actions().mouseMove(userpage.viewerRoleFirstUser).perform();
                    userpage.viewerRoleFirstUser.click().then(() => {
                        browser.sleep(4000);
                        this.verifyRemovedAdminIsNotPopulated();
                    })
                }
            })
        })
    }



    // Method to verify that the names of all the users those who were marked as admin in users page is populated in administrators section
    compareUsersPageAdminNamesWithAdministratorsNamelist(): any {
        navigationHelper.navigateToUsersPage();
        browser.sleep(15000);
        userpage.userpageAdminNameList.each((item) => {
            browser.actions().mouseMove(item).perform();
            item.getText().then((txt) => {
                userpageAdminList.push(txt)
            })
        }).then(() => {
            navigationHelper.navigateToCompanySettingsPage();
            this.administratorsUserName.each((item1) => {
                browser.actions().mouseMove(item1).perform();
                item1.getText().then((txt1) => {
                    companysettingpageAdminList.push(txt1)
                })
            }).then(() => {
                expect(userpageAdminList).toEqual(companysettingpageAdminList);
            })
        })
    }

    // Method to verify that the email ids of all the users those who were marked as admin in users page is populated in administrators section 
    compareUsersPageAdminEmailsWithAdministratorsEmailslist(): any {
        navigationHelper.navigateToUsersPage();
        browser.sleep(10000);
        userpage.userpageAdminEmailList.each((item) => {
            browser.actions().mouseMove(item).perform();
            item.getText().then((txt) => {
                userpageAdminEmailList.push(txt)
            })
        }).then(() => {
            navigationHelper.navigateToCompanySettingsPage();
            this.administratorsEmailId.each((item1) => {
                browser.actions().mouseMove(item1).perform();
                item1.getText().then((txt1) => {
                    companysettingpageAdminEmailList.push(txt1)
                })
            }).then(() => {
                expect(userpageAdminEmailList).toEqual(companysettingpageAdminEmailList);
            })
        })
    }

}
