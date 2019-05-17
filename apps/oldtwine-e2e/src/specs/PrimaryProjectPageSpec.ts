import { browser, by, element, $$, } from 'protractor'
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { LoginPage } from '../pageObjects/loginPage';
import { CreateNewProject } from '../pageObjects/createNewProjectPage';
import { DashboardPage } from '../pageObjects/dashboardPage'
import { NavigationHelper } from '../utils/navigationHelper.util';

const loginPage = new LoginPage();
const primaryProjectPage = new PrimaryProjectPage();
const params = browser.params;
const navigationHelper = new NavigationHelper();
const jsonPrimaryProjectPage = require('../testData/primaryProjectPageData.json');
const browserWaitHelper = new BrowserWaitHelper();
const createNewProject = new CreateNewProject();
const dashboardPage = new DashboardPage();

describe('primary project page', () => {
    it('User should be able to sign in to twine with valid credentials', () => {
        loginPage.login(params.username, params.password);
        browserWaitHelper.waitForElement(dashboardPage.dashboardHeader);
        expect(dashboardPage.dashboardHeader.isDisplayed).toBeTruthy();
    });

    it('User should be able to navigate to primary projects page by clicking projects', () => {
        navigationHelper.navigateToProjectsPage();
    });

    it('Verify the UX of primary project page header', () => {
        primaryProjectPage.textAttributes(primaryProjectPage.allProjectsHeader, jsonPrimaryProjectPage.allProjects.projectsPageHeader, jsonPrimaryProjectPage.headerProperties.fontFamily, jsonPrimaryProjectPage.headerProperties.fontSize, jsonPrimaryProjectPage.headerProperties.fontWeight, jsonPrimaryProjectPage.headerProperties.color);
    });

    it('Verify the presence of filter and list/tile view icon', () => {
        expect(primaryProjectPage.filterIcon.isDisplayed()).toBeTruthy();
        expect(primaryProjectPage.viewIcon.isDisplayed()).toBeTruthy();
    });

    it('Default project named My Project should be visible', () => {
        expect(primaryProjectPage.defaultTileProjectName.isDisplayed()).toBeTruthy();
    });

    it('Verify the details of My Project tile', () => {
        primaryProjectPage.verifyProjectTileContent();
    });

    it('Verify that the page has create button', () => {
        browserWaitHelper.waitForElement(primaryProjectPage.createButton);
        expect(primaryProjectPage.createButton.getCssValue("background-color")).toBe(jsonPrimaryProjectPage.createButton.createButtonDefaultColour);
        expect(primaryProjectPage.createButton.getCssValue("color")).toBe(jsonPrimaryProjectPage.createButton.color);
        expect(primaryProjectPage.createButton.getText()).toContain("CREATE", "+");
    });

    it('Clicking on create button should navigate to project creation wizard 1', () => {
        browser.sleep(5000);
        primaryProjectPage.createButton.click();
        browser.sleep(5000);
        browserWaitHelper.waitForTextToBePresentInElement(primaryProjectPage.projectCreationWizard1Header, "CREATE NEW PROJECT");
    });

    it('Verify that the Project name text box is present', () => {
        expect(createNewProject.projectNameInput.isDisplayed()).toBeTruthy();
    });

    it('Create a new project through the creation wizards', () => {
        primaryProjectPage.enterDynamicValueIntoProjectNameTextBox();
    });

    it('Clicking on the next button navigates to project creation page 2', () => {
        createNewProject.nextButton.click();
        browserWaitHelper.waitForElement(createNewProject.page2Header);
    });

    it('Clicking on the next button navigates to project creation page 3', () => {
        createNewProject.nextButton.click();
        browserWaitHelper.waitForElement(createNewProject.page3Header);
    });

    it('Clicking on create button should navigate to the respective project inventory page', () => {
        createNewProject.createButton.click();
        browserWaitHelper.waitForElement(createNewProject.page3Header);
    });

    it('Navigate to primary projects page to check whether the newly created project is displayed', () => {
        primaryProjectPage.ensureNewlyCreatedProjectIsDisplayedInProjectsPage();
    });

    it('Verify whether overflow button is displayed in the tile and check whether dropdown has two options displayed upon clicking', () => {
        expect(primaryProjectPage.newTileOverflowButton.isDisplayed()).toBeTruthy();
        primaryProjectPage.newTileOverflowButton.click();
        expect(primaryProjectPage.addMembersButton.getText()).toContain(jsonPrimaryProjectPage.allProjects.overflowDropdownOption1);
        expect(primaryProjectPage.deleteProjectButton.getText()).toContain(jsonPrimaryProjectPage.allProjects.overflowDropdownOption2);
    });

    it('Verify that the user is able to delete the newly created project', () => {
        primaryProjectPage.deletingNewlyCreatedProject();
    });

    it('Verify that the user is able to delete all the created projects', () => {
        primaryProjectPage.deletingAllCreatedProjects();
    });

    // it("Verify that the deleted project does not exist in the projects page", () => {
    //     dashboardPage.dashboardLink.click();
    //     dashboardPage.projectsLink.click();
    //     primaryProjectPage.ensureTheAbsenceOfCreatedProject();
    // });
});