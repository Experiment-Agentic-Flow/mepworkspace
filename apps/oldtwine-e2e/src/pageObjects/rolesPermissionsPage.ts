import { element, by, browser } from "protractor";
import { protractor } from "protractor/built/ptor";
import { Common } from "../utils/common.util";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const common = new Common();
const browserWaitHelper = new BrowserWaitHelper();
const newRoleName = common.fnRandomChar();

const jsonRolesPermissionsData = require('../testData/rolesPermissionsData.json');

export class RolesPermissions {
    rolesList = element.all(by.css("input[placeholder='Enter role name...']"));
    addButton = element.all(by.css("button[id='Button']")).get(0);
    newRoleTextInput = element(by.css("input[title='undefined']"))
    rolesSnackbar = element(by.css("tr td[class='snacktext']"));

    //Method to retrieve available roles list from roles and permissions page
    async retrieveAvailableListOfRoles(): Promise<any> {
        const arr = [];
        await this.rolesList.each((role) => {
            browser.actions().mouseMove(role).perform();
            role.getAttribute("title").then((roleName) => {
                const roleUpperCase = roleName.toUpperCase();
                arr.push(roleUpperCase);
                MyGlobals.rolesList = arr.sort()
            })
        })
        return MyGlobals.rolesList;
    }

    //Method to click on the add button
    clickOnAddButton(): void {
        this.addButton.getText().then((text) => {
            expect(text).toContain(jsonRolesPermissionsData.buttonText.add)
        })
        this.addButton.click();
    }

    //Method to add new role in roles and permissions page
    async addNewRole(): Promise<any> {
        this.clickOnAddButton();
        this.newRoleTextInput.sendKeys(newRoleName);
        await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB).then(() => {
            browserWaitHelper.waitForTextToBePresentInElement(this.rolesSnackbar, "Role successfully added");
            this.rolesList.last().getAttribute("title").then((text) => {
                MyGlobals.newlyAddedRole = text;
            });
        })
        return MyGlobals.newlyAddedRole;
    }

    //Method to delete a newly added role
    deleteNewlyAddedRole(): void {
        browser.sleep(3000)
        const title = MyGlobals.newlyAddedRole;
        const moreButtonNewRole = element(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[16]/div'))
        const deleteButton = element.all(by.xpath('//input[@title="' + title + '"]/ancestor::tr/td[16]/div/more-menu/div/ul/li')).get(1)
        browser.actions().mouseMove(moreButtonNewRole).perform()
        common.clickOnElement(moreButtonNewRole);
        common.clickOnElement(deleteButton);
    }
}