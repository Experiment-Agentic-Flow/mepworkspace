import { browser, element, by } from 'protractor';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";
import { CreateNewProject } from '../pageObjects/createNewProjectPage';
import { Common } from '../utils/common.util';
import { DashboardPage } from '../pageObjects/dashboardPage'

const jsonPrimaryProjectPage = require('../testData/primaryProjectPageData.json');
const browserWaitHelper = new BrowserWaitHelper();
const createNewProject = new CreateNewProject();
const common = new Common();
const projectName = common.fnRandomChar();
const dashboardPage = new DashboardPage();


export class PrimaryProjectPage {

    allProjectsHeader = element(by.css("span[title='ALL PROJECTS']"));
    inventoryHeader = element(by.css("#title-header-text > span"));
    defaultTileProjectName = element(by.css("div[class='title']"));
    defaultTileOwnerName = element(by.css("div[class='subtitle']"));
    filterIcon = element(by.css("app-root > div > div:nth-child(2) > div:nth-child(2) > projects > div > div:nth-child(2) > div > div > icon-button[icon='common:filtericon']"));
    viewIcon = element(by.css("app-root > div > div:nth-child(2) > div:nth-child(2) > projects > div > div:nth-child(2) > div > div > icon-button[icon='common:tile']"));
    createButton = element(by.xpath("//projects/div/div[2]/div/div/primary-button/button"));
    projectCreationWizard1Header = element(by.css("div[id='title1']"));
    projectNameTextField = element(by.css("#name"));
    projectTiles = element.all(by.css("div[class='title useEllipses']"))
    projectCreationCreateButton = element(by.id("nextButton"));
    projectInventoryCrumb = element(by.css("div[class='crumb-title']"));
    newTileProjectname = element.all(by.css("div[class='title useEllipses']")).get(0);
    newTileOwnerName = element(by.css("div[class='subtitle useEllipses']"));
    overFlowButton = element.all(by.xpath("//div[@class='title useEllipses']/ancestor::div/div[@class='dropdown']"));
    newTileOverflowButton = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > projects > div > div.flexRowContainer > div.project-list > div:nth-child(2) > div.card-container > div.dropdown > div"));
    addMembersButton = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > projects > div > div.flexRowContainer > div.project-list > div:nth-child(2) > div.card-container > div.dropdown.show > ul > li:nth-child(1) > a"));
    deleteProjectButton = element(by.css("body > app-startup > app-root > div > div.flexRowFill.flexColumnContainer > div.flexColumnFill > projects > div > div.flexRowContainer > div.project-list > div:nth-child(2) > div.card-container > div.dropdown.show > ul > li:nth-child(2) > a"));


    //Method to check attributes of a text
    textAttributes(expectedTextLocator, expectedText, fontFamily, fontSize, fontWeight, fontColour): void {
        expect(expectedTextLocator.getText()).toBe(expectedText);
        expect(expectedTextLocator.getCssValue("font-family")).toContain(fontFamily);
        expect(expectedTextLocator.getCssValue("font-size")).toBe(fontSize);
        expect(expectedTextLocator.getCssValue("font-weight")).toBe(fontWeight);
        expect(expectedTextLocator.getCssValue("color")).toBe(fontColour);
    }

    //Method to verify the UI content of My Project default tile
    verifyProjectTileContent(): void {
        this.textAttributes(this.defaultTileProjectName, jsonPrimaryProjectPage.allProjects.defProjectName, jsonPrimaryProjectPage.defaultProjectName.fontFamily, jsonPrimaryProjectPage.defaultProjectName.fontSize, jsonPrimaryProjectPage.defaultProjectName.fontWeight, jsonPrimaryProjectPage.defaultProjectName.color);
        //this.textAttributes(this.defaultTileOwnerName, jsonPrimaryProjectPage.allProjects.defOwnerName, jsonPrimaryProjectPage.defaultOwnerName.fontFamily, jsonPrimaryProjectPage.defaultOwnerName.fontSize, jsonPrimaryProjectPage.defaultOwnerName.fontWeight, jsonPrimaryProjectPage.defaultOwnerName.color);
        //expect(primaryProjectPage.btnoverflow.isDisplayed()).toBeFalsy();
    }

    //Method to add new project name dynamically during creation
    async enterDynamicValueIntoProjectNameTextBox(): Promise<any> {
        browser.sleep(3000);
        createNewProject.projectNameInput.sendKeys(projectName);
        await createNewProject.projectNameInput.getAttribute("title").then((text) => {
            MyGlobals.newlyAddedProjectName = text;
        })
        return MyGlobals.newlyAddedProjectName;
    }

    //Method to navigate to projects page after creating a project
    ensureNewlyCreatedProjectIsDisplayedInProjectsPage(): void {
        dashboardPage.projectsLink.click();
        browser.driver.navigate().refresh();
        browserWaitHelper.waitForTextToBePresentInElement(this.allProjectsHeader, "ALL PROJECTS");
        browser.sleep(6000);
        this.newTileProjectname.getText().then((retrievedProjectName) => {
            expect(retrievedProjectName).toBe(MyGlobals.newlyAddedProjectName);
        });
    }

    //Method to delete the newly created project
    deletingNewlyCreatedProject(): any {
        browser.driver.navigate().refresh();
        this.newTileProjectname.getText().then((deletedProject) => {
            MyGlobals.deletedProject = deletedProject;
            this.newTileOverflowButton.click().then(() => {
                expect(this.deleteProjectButton.isDisplayed()).toBeTruthy();
                this.deleteProjectButton.click();
                browser.sleep(4000);
            })
        });
    }

    //Method to delete all the created projects present
    async deletingAllCreatedProjects(): Promise<any> {
        browser.driver.navigate().refresh();
        this.projectTiles.count().then((tileCount) => {
            MyGlobals.projectTileCount = tileCount;
            if (MyGlobals.projectTileCount > 1) {
                for (let i = MyGlobals.projectTileCount; i >= 1; i--) {
                    this.newTileOverflowButton.click().then(() => {
                        this.deleteProjectButton.click();
                        browser.sleep(5000);
                    })
                }
            }
        })
    }

    //Method to create a new project with dynamic project name
    createNewProjectWithDynamicNameFromPrimaryProjectsPage(): void {
        this.createButton.click();
        browserWaitHelper.waitForTextToBePresentInElement(createNewProject.page1Header, "CREATE NEW PROJECT");
        createNewProject.enterDynamicValueIntoProjectNameTextBox();
        createNewProject.nextButton.click();
        browserWaitHelper.waitForElement(createNewProject.page2Header);
        createNewProject.nextButton.click();
        browserWaitHelper.waitForElement(createNewProject.page3Header);
        createNewProject.createButton.click();
        browserWaitHelper.waitForElement(this.projectInventoryCrumb);
    }

    // //Method to verify that the deleted project is not displayed in the projects page
    // ensureTheAbsenceOfCreatedProject(): void {
    //     this.projectTiles.each((project) => {
    //         project.getText().then((text) => {
    //             expect(text).not.toBe(MyGlobals.deletedProject);
    //         })
    //     })
    // }
}