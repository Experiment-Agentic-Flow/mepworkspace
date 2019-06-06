import { browser, element, by } from 'protractor';
import { Common } from '../utils/common.util';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { ProjectInventory } from '../pageObjects/projectInventoryPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { EstimateLayoutPage } from '../pageObjects/estimateLayoutPage';
import { NavigationHelper } from '../utils/navigationHelper.util';
import moment = require('moment');
import { DashboardPage } from './dashboardPage';

const common = new Common();
const primaryProjectPage = new PrimaryProjectPage();
const dashboardPage = new DashboardPage();
const browserWaitHelper = new BrowserWaitHelper();
const estimateLayoutPage = new EstimateLayoutPage();
const navigationHelper = new NavigationHelper();
const estimateName1 = common.fnRandomChar();
const estimateName2 = common.fnRandomChar();
const estimateName3 = common.fnRandomChar();

const jsonCreateNewEstimateData = require('../testData/createNewEstimateData.json')

export class CreateNewEstimatePage {
    escButton = element(by.css("div[class='escape-text']"));
    page1Header = element(by.css("div[class='create-new-estimate center-item']"));
    stepIndicator = element(by.css("div[class='est-step-indicator']"));
    estimateNameInput = element(by.id("name"));
    estimateNameLabel = element(by.id("nameLabel"));
    estimateNameBorderBottom = element(by.id("nameBar"));
    nextButton = element(by.id("nextButton"));


    ///////////////// Estimate creation wizard 2////////////////////////////////

    page2Header = element(by.id("title2"));
    previousButton = element(by.id("previousButton"));
    createButton = element(by.id("nextButton"));

    //Method to enter project name dynamically during creation
    async enterDynamicValueIntoEstimateNameTextBox(): Promise<any> {
        this.estimateNameInput.click();
        this.estimateNameInput.sendKeys(estimateName1);
        await this.estimateNameInput.getAttribute("title").then((estimateName) => {
            if (estimateName === MyGlobals.estimatesList[0] && MyGlobals.estimatesList[1] === undefined) {
                common.clearTextFieldAndInputText(this.estimateNameInput, estimateName2);
                this.estimateNameInput.getAttribute("title").then((changedName) => {
                    MyGlobals.estimatesList.push(changedName);
                })
            }
            else if (estimateName === MyGlobals.estimatesList[0] && MyGlobals.estimatesList[1] !== undefined) {
                common.clearTextFieldAndInputText(this.estimateNameInput, estimateName3);
                this.estimateNameInput.getAttribute("title").then((changedName) => {
                    MyGlobals.estimatesList.push(changedName);
                })
            }
            else {
                MyGlobals.estimatesList.push(estimateName)
            }
        })
        return MyGlobals.estimatesList;
    }

    //Method to create a new estimate with dynamic estimate name under a new project
    createNewEstimateUnderNewProject(): any {
        primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
        navigationHelper.navigateToEstimatesPageFromProjectInventory();
        this.createNewEstimateFromTheEstimatesLayout();
        browserWaitHelper.waitForElement(dashboardPage.projectsLink);
    }

    //Creating New Estimate from the Estimates Layout
    createNewEstimateFromTheEstimatesLayout(): any {
        estimateLayoutPage.addButton.click();
        estimateLayoutPage.estimateOption.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage1.headerTextPage1)
        this.enterDynamicValueIntoEstimateNameTextBox();
        this.nextButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage2.headerTextPage2);
        this.createButton.click().then(() => {
            common.retrieveCurrentSystemDate();
            common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
            common.retrieveCurrentSysDateAndAddAMinuteToIt();
        })
    }

    //Creating Multiple Estimates from the Estimates Layout
    createMultipleEstimatesFromTheEstimatesLayout(): any {
        estimateLayoutPage.addButton.click();
        estimateLayoutPage.estimateOption.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage1.headerTextPage1)
        this.enterDynamicValueIntoEstimateNameTextBox();
        this.nextButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage2.headerTextPage2);
        this.createButton.click().then(() => {
            common.retrieveCurrentSystemDate();
            common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
            common.retrieveCurrentSysDateAndAddAMinuteToIt();
            browser.navigate().back();
            browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage1.headerTextPage1)
            this.enterDynamicValueIntoEstimateNameTextBox();
            this.nextButton.click();
            browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage2.headerTextPage2);
            this.createButton.click().then(() => {
                common.retrieveCurrentSystemDate();
                common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
                common.retrieveCurrentSysDateAndAddAMinuteToIt();
                browser.navigate().back();
                browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage1.headerTextPage1)
                this.enterDynamicValueIntoEstimateNameTextBox();
                this.nextButton.click();
                browserWaitHelper.waitForTextToBePresentInElement(this.page1Header, jsonCreateNewEstimateData.createNewEstimatePage2.headerTextPage2);
                this.createButton.click().then(() => {
                    common.retrieveCurrentSystemDate();
                    common.retrieveCurrentSysDateAndSubtractOneMinuteFromIt();
                    common.retrieveCurrentSysDateAndAddAMinuteToIt();
                })

            })
        })
    }
}