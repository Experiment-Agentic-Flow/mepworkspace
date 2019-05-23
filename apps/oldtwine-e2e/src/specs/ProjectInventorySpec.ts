import { browser, protractor } from 'protractor'
import { DashboardPage } from '../pageObjects/dashboardPage'
import { LoginPage } from '../pageObjects/loginPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { NavigationHelper } from '../utils/navigationHelper.util';
import { ProjectInventory } from "../pageObjects/projectInventoryPage";
import { Common } from "../utils/common.util";
import { CreateNewProject } from '../pageObjects/createNewProjectPage';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const loginPage = new LoginPage();
const params = browser.params;
const primaryProjectPage = new PrimaryProjectPage();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const navigationHelper = new NavigationHelper();
const createNewProject = new CreateNewProject();
const projectInventory = new ProjectInventory();
const common = new Common();

const jsonPrimaryProjectPage = require('../testData/primaryProjectPageData.json');
const jsonProjectInventory = require('../testData/projectInventoryData.json');
const jsonCommon = require('../testData/commonData.json')

describe("Verify Project Inventory Page", () => {

    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    })

    it('User should be able to navigate to primary projects page by clicking on projects from left nav', () => {
        navigationHelper.navigateToProjectsPage();
    })

    it('Create a new project through project creation wizarding process', () => {
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    })

    it('Navigate to primary projects page to check whether the newly created project is displayed', () => {
        primaryProjectPage.ensureNewlyCreatedProjectIsDisplayedInProjectsPage();
    })

    it('Click on the new created project tile', () => {
        projectInventory.newlyCreatedProjectTile.click();
        browser.sleep(3000);
    })

    it('Verify the project inventory title', () => {
        browserWaitHelper.waitForTextToBePresentInElement(projectInventory.projectTitle, MyGlobals.newlyAddedProjectName);
    })

    it('Verify the UX of Add button', () => {
        expect(projectInventory.addButton.getCssValue("background-color")).toBe(jsonPrimaryProjectPage.createButton.createButtonDefaultColour);
        expect(projectInventory.addButton.getCssValue("color")).toBe(jsonPrimaryProjectPage.createButton.color);
        expect(projectInventory.addButton.getText()).toBe(jsonCommon.buttonText.add);
    })

    it("Verify that the user is able to access add drop down by clicking on ADD drop down button", () => {
        expect(projectInventory.addButton.getText()).toBe(jsonCommon.buttonText.add);
        projectInventory.addButton.click();
        expect(projectInventory.addDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the add drop down by clicking on the add drop down button once again", () => {
        projectInventory.addButton.click();
    })

    it("Verify that the user is able to access add drop down by hitting ENTER key when ADD drop down button has focus", () => {
        projectInventory.addButton.sendKeys(protractor.Key.ENTER);
        expect(projectInventory.addDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the add drop down by hitting ENTER key when ADD drop down button has focus", () => {
        projectInventory.addButton.sendKeys(protractor.Key.ENTER);
    })

    it("Verify that the user is able to access add drop down by hitting SPACE key when ADD drop down button has focus", () => {
        projectInventory.addButton.sendKeys(protractor.Key.SPACE);
        expect(projectInventory.addDropDownList.isDisplayed()).toBeTruthy();
    })

    it("Verify that the user is able to close the add drop down by hitting SPACE key when ADD drop down button has focus", () => {
        projectInventory.addButton.sendKeys(protractor.Key.SPACE);
    })

    it("Verify that the user is able to get rid of the add drop down by clicking away from it", () => {
        projectInventory.addButton.click();
        expect(projectInventory.addDropDownList.isDisplayed()).toBeTruthy();
        projectInventory.projectTitle.click();
    })

    it("Verify the drop down menu item\'s content", () => {
        common.compareDropDownMenuItemsWithExpectedListItems(projectInventory.addButton, projectInventory.addDropDownList, projectInventory.addButtonDropDownListItems, jsonProjectInventory.dropDownListItems.addDropDownListItems)
    })

    it("Verify that the user is able to select a drop down option through keyboard action", () => {
        projectInventory.addButton.sendKeys(protractor.Key.ENTER, protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER)
        browserWaitHelper.waitForTextToBePresentInElement(projectInventory.createProjectMemberHeader, jsonProjectInventory.headers.projectMembersHeader);
        browser.navigate().back();
    })

    it("Verify that the user is able to navigate through the drop-down list items using arrow down key and select an option from the drop down", () => {
        browser.sleep(3000);
        projectInventory.addButton.sendKeys(protractor.Key.ENTER, protractor.Key.DOWN, protractor.Key.ENTER)
        browserWaitHelper.waitForTextToBePresentInElement(projectInventory.createFolderHeader, jsonProjectInventory.popUpDetails.createFolderHeader);
        projectInventory.cancelButton.click();
    })

    it('Verify that when the user selects Folder option from Add drop down list, create folder pop up should be displayed', () => {
        projectInventory.addButton.click();
        projectInventory.folderOption.click();
        expect(projectInventory.createFolderHeader.getText()).toBe(jsonProjectInventory.popUpDetails.createFolderHeader)
        projectInventory.cancelButton.click();
    })

    it('Verify that when the user selects Project Member option from Add drop down list, it should take the user to project members page', () => {
        projectInventory.addButton.click();
        projectInventory.projectMemberOption.click();
        expect(projectInventory.createProjectMemberHeader.getText()).toContain(jsonProjectInventory.headers.projectMembersHeader)
        browser.navigate().back();
    })

    it('Verify that clicking on Associated Documents folders navigates to respective folder page', () => {
        projectInventory.associatedDocumentsDefaultFolder.click().then(() => {
            browser.sleep(6000).then(() => {
                expect(projectInventory.folderPageHeader.getText()).toBe(jsonProjectInventory.headers.associateDocumentFolderHeaderUC);
            })
        })
    })

    it('Verify that clicking on Associated Documents bread crumb navigates back to project Inventory page', () => {
        projectInventory.projectInventoryLink.click();
        expect(projectInventory.projectInventoryHeader.getText()).toBe(jsonProjectInventory.headers.projectInventoryHeader);
    })

    it('Verify that clicking the default Drawings & Specs folders navigates to its respective folder page', () => {
        projectInventory.drawingsSpecsDefaultFolder.click().then(() => {
            browser.sleep(6000).then(() => {
                expect(projectInventory.folderPageHeader.getText()).toBe(jsonProjectInventory.headers.drawingsSpecsFolderHeader);
            })
        })
    })

    it('Verify that clicking the bread crumb from default Drawings & Specs folder page navigates back to project Inventory page', () => {
        projectInventory.projectInventoryLink.click();
        expect(projectInventory.projectInventoryHeader.getText()).toBe(jsonProjectInventory.headers.projectInventoryHeader);
    })


    it('Verify that clicking the default Estimates folders navigates to its respective folder page', () => {
        projectInventory.estimatesDefaultFolder.click().then(() => {
            browser.sleep(6000).then(() => {
                expect(projectInventory.folderPageHeaderEstimates.getText()).toBe(jsonProjectInventory.headers.estimatesFolderHeader);
            })
        })
    })

    it('Verify that clicking the bread crumb from default Estimates folder page navigates back to project Inventory page', () => {
        projectInventory.projectInventoryLinkEstimates.click();
        expect(projectInventory.projectInventoryHeader.getText()).toBe(jsonProjectInventory.headers.projectInventoryHeader);
    })

    it('Verify that clicking the default Models folders navigates to its respective folder page', () => {
        projectInventory.modelsDefaultFolder.click().then(() => {
            browser.sleep(6000).then(() => {
                expect(projectInventory.folderPageHeader.getText()).toBe(jsonProjectInventory.headers.modelsFolderHeader);
            })
        })
    })

    it('Verify that clicking the bread crumb from default Models folder page navigates back to project Inventory page', () => {
        projectInventory.projectInventoryLink.click();
        expect(projectInventory.projectInventoryHeader.getText()).toBe(jsonProjectInventory.headers.projectInventoryHeader);
    })

    it('Verify that Add button changes to display its selected state upon clicking on the add button', () => {
        expect(projectInventory.addButton.getCssValue("background-color")).toBe(jsonPrimaryProjectPage.createButton.createButtonDefaultColour);
        projectInventory.addButton.click().then(() => {
            expect(projectInventory.addButton.getCssValue("background-color")).toBe(jsonPrimaryProjectPage.createButton.createButtonSelectedStateColour);
        })
    })

    xit('Make sure that the folder name does not allow duplication', () => {
        projectInventory.addButton.click();
        projectInventory.folderOption.click();
        projectInventory.createFolderInputField.sendKeys(jsonProjectInventory.textInputs.duplicateFolderName);
        common.retrieveErrorString(projectInventory.existingNameErrorMsg, jsonProjectInventory.errorString.duplicationError)
        projectInventory.cancelButton.click();
    })

    it('Verify that user is able to add a New Folder', () => {
        projectInventory.createNewFolder();
    })

    it('Verify that user able to close the Create Folder popup', () => {
        projectInventory.addButton.click();
        projectInventory.folderOption.click();
        projectInventory.cancelButton.click();
    })

    it('Verify that create button is not enabled without entering text', () => {
        projectInventory.addButton.click();
        projectInventory.folderOption.click();
        expect(projectInventory.createFolderHeader.getText()).toBe(jsonProjectInventory.popUpDetails.createFolderHeader);
        expect(projectInventory.createButton.isEnabled()).toBeFalsy();
        projectInventory.cancelButton.click();
    })

    it('Verify that clicking the Newly Created folders navigates to its respective folder page', () => {
        projectInventory.newFolderName.click().then(() => {
            browser.sleep(6000).then(() => {
                expect(projectInventory.folderPageHeader.getText()).toBe(jsonProjectInventory.headers.createFolderHeader);
            })
        })
    })

    it('Verify that clicking the bread crumb from Newly Created folder page navigates back to project Inventory page', () => {
        projectInventory.projectInventoryLink.click();
        expect(projectInventory.projectInventoryHeader.getText()).toBe(jsonProjectInventory.headers.projectInventoryHeader);
    })

    it('Verify that the details of the newly created folder', () => {
        projectInventory.verifyNewFolderDetails();
    })

    it('Make sure that each and every folder has more button', () => {
        projectInventory.moreButton.each((item) => {
            browser.actions().mouseMove(item).perform();
            expect(item.isDisplayed()).toBeTruthy();
        })
    })

    it('Verify that the user is able to rename a folder', () => {
        projectInventory.moreButton.get(0).click();
        projectInventory.renameOption.click();
        expect(projectInventory.renamePopUPHeader.isDisplayed()).toBeTruthy();
        projectInventory.renameInputField.sendKeys(jsonProjectInventory.textInputs.renameText);
        projectInventory.renameButton.click();
    })

    it('Verify that the default folder name is replaced by the new name', () => {
        projectInventory.makeSureThatTheFolderIsRenamed();
    })

})