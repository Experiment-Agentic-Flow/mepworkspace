import { browser, by, element, protractor } from 'protractor';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { MyGlobals } from '../../../../apps/oldtwine-e2e/globals';
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();

const jsonProjectInventory = require('../testData/projectInventoryData.json');

export class ProjectInventory {
    projectTitle = element(by.id("title-header-text"));
    projectInventoryCrumb = element(by.css("div[class='crumb-title']"));
    projectInventoryHeader = element(by.css("div[class='crumb-title'] > div"));
    newlyCreatedProjectTile = element.all(by.css("div[class='title useEllipses']")).get(0);
    addButton = element(by.id("bsdropdown-button-ADD"));
    addButtonDropDownListItems = element.all(by.css("bs-dropdown > div > ul > li > a"));
    moreButton = element.all(by.id("bsdropdown-button-undefined"));
    renameOption = element.all(by.id("bsdropdown-noroute-item-Rename")).get(0);
    deleteOption = element.all(by.id("bsdropdown-noroute-item-Delete")).get(0);
    addDropDownList = element(by.css("bs-dropdown > div > ul"));
    folderOption = element(by.id("bsdropdown-noroute-item-Folder"));
    projectMemberOption = element(by.id("bsdropdown-route-item-Project Member"));
    createFolderHeader = element(by.xpath("//h4[text()='Create Folder']"));
    createFolderInputField = element(by.css("#createFolderModal > div > div > div.modal-body > div:nth-child(1) > input"));
    createProjectMemberHeader = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > project-members > div > div.flexColumnFill > div.project-members > div:nth-child(1)"));
    cancelButton = element(by.css("button[class='secondary-button centerVertical text-button']"));
    createButton = element(by.css("primary-button[text='Create'] > button[class='primary-button centerVertical flexColumnContainer text-button']"));
    folderNameList = element.all(by.css("tr > td:nth-child(2) > a > span"));
    newFolderName = element(by.xpath("//tr/td[2]/a/span[text()='MEPTWINE']"));
    folderPageHeader = element(by.css("div[class='crumb-title'] > div"));
    renamePopUPHeader = element(by.xpath("//div/h4[@class='modal-title' and text()='Rename An Item']"));
    renameInputField = element(by.css("#renameItemModal > div > div > div.modal-body > div.flexColumnContainer > div.flexColumnFill > div:nth-child(2) > input"));
    renameButton = element(by.css("button[class='btn btn-primary']"));
    folderPageHeaderEstimates = element(by.css("span[class='text-title']"));
    projectInventoryLink = element(by.xpath("//a[text()='PROJECT INVENTORY']"));
    projectInventoryLinkEstimates = element(by.xpath("//span[text()='PROJECT INVENTORY']"));
    associatedDocumentsDefaultFolder = element(by.xpath("//table/tbody/tr[2]/td[2]/a/span"));
    drawingsSpecsDefaultFolder = element(by.xpath("//table/tbody/tr[3]/td[2]/a/span"));
    estimatesDefaultFolder = element(by.xpath("//table/tbody/tr[4]/td[2]/a/span"));
    modelsDefaultFolder = element(by.xpath("//table/tbody/tr[5]/td[2]/a/span"));
    existingNameErrorMsg = element(by.xpath("//div[text()='A file/folder with same name already exists.']"));
    lastModifiedUserName = element(by.css("tr:nth-child(3) > td:nth-child(4) > span"));
    userProfileName = element(by.css("div[class='userMenuName useEllipses']"));

    // Method to verify that the user is able to create a New Folder
    createNewFolder(): any {
        browser.sleep(2000);
        this.folderOption.click();
        this.createFolderInputField.sendKeys(jsonProjectInventory.textInputs.createFolderInputText);
        this.createButton.click().then(() => {
            browser.navigate().refresh();
            browser.sleep(5000);
            this.folderNameList.each((item) => {
                browser.actions().mouseMove(item).perform();
                item.getText().then((txt) => {
                    MyGlobals.folderNameListProjectInventory.push(txt)
                })
            }).then(() => {
                expect(MyGlobals.folderNameListProjectInventory).toContain(jsonProjectInventory.textInputs.createFolderInputText);
            })
        })
    }

    // Method to verify the newly created folder as respective folder details
    verifyNewFolderDetails(): any {
        dashboardPage.userProfileIcon.click();
        browserWaitHelper.waitForElement(this.userProfileName);
        this.userProfileName.getText().then((userName) => {
            this.projectTitle.click();
            this.lastModifiedUserName.getText().then((defaultName) => {
                expect(defaultName).toBe(userName);
            })
        })
    }

    // Method to make sure that the folder is renamed
    makeSureThatTheFolderIsRenamed(): any {
        browser.navigate().refresh().then(() => {
            browser.sleep(5000);
            this.folderNameList.each((item) => {
                browser.actions().mouseMove(item).perform();
                item.getText().then((txt) => {
                    MyGlobals.folderNameListProjectInventory.push(txt)
                })
            }).then(() => {
                expect(MyGlobals.folderNameListProjectInventory).not.toContain(jsonProjectInventory.textInputs.associateDocumentFolderText);
            }).then(() => {
                expect(MyGlobals.folderNameListProjectInventory).toContain(jsonProjectInventory.textInputs.renameText);
            })
        })
    }



}