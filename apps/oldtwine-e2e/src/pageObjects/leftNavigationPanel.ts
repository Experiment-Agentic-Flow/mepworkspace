import { browser, by, element } from 'protractor';
import { DashboardPage } from './dashboardPage';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { MyGlobals } from "../../../../apps/oldtwine-e2e/globals";

const dashboardPage = new DashboardPage();
const jsonLeftNav = require('../testData/leftNavigationPanelData.json');
const primaryProjectPage = new PrimaryProjectPage();
const browserWaitHelper = new BrowserWaitHelper();

export class LeftNavigationPanel {

  hamburgerIcon = element(by.css("div[class='icon-div']"));
  companyNameText = element(by.css("div[class='flexColumnStatic companyName']"));
  companyImageHeader = element(by.css("div[class='flexRowStatic flexColumnContainer header companyMenuImage']"));
  dashboardIconLeftPanelMenu = element(by.css("mat-icon[title='Dashboard']"));
  projectsIconLeftPanelMenu = element(by.css("mat-icon[title='Projects']"));
  secondLevelNavigationDefaultProject = element(by.css("span[id='myProject']"));
  secondLevelNavigationCreatedProject = element(by.id("project"));
  secondLevelNavigationLastCreatedProject = element.all(by.css("span[id='project']")).get(0);
  secondLevelNavigationPanelScrollbar = element(by.css("div[class='flexColumnFill flexRowContainer navmenu-scrollbar']"));
  librariesIconLeftPanelMenu = element(by.css("div > div > a > mat-icon[title='Libraries']"));
  leftPanelBlueBorder = element(by.css("div[class='flexRowStatic nav-item nav-item-selected']"));
  reportingIconLeftPanelMenu = element(by.id("Reporting")).element(by.css("mat-icon[title='Reporting']"));
  costHistoryIconLeftPanelMenu = element(by.id("Cost History")).element(by.css("mat-icon[title='Cost History']"));
  activityIconLeftPanelMenu = element(by.id("Activity")).element(by.css("mat-icon[title='Activity']"));
  settingsIconLeftPanelMenu = element(by.id("Settings")).element(by.css("mat-icon[title='Settings']"));
  showMoreLessButton = element(by.css("div[class='showMore']"));
  projectExpandIcon = element(by.css("mat-icon[class='icon project-material-icons alignIcon mat-icon mat-icon-no-color']"));
  projectCollapseIcon = element(by.css("mat-icon[class='project-material-icons alignIcon mat-icon icon mat-icon-no-color']"));


  //Method to verify the UX of left navigation panel menu items
  verifyUXofLeftNavigationPanelMenuItems(): any {
    expect(this.companyImageHeader.isDisplayed()).toBeTruthy();
    expect(this.companyNameText.isDisplayed()).toBeTruthy();
    expect(this.companyNameText.getText()).toBe(jsonLeftNav.leftPanelMenu.panelTrimbleTitle);
    expect(dashboardPage.dashboardLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.dashboardLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelDashboardMenu);
    expect(dashboardPage.projectsLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.projectsLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelProjectsMenu);
    expect(dashboardPage.librariesLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.librariesLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelLibrariesMenu);
    expect(dashboardPage.reportingLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.reportingLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelReportingMenu);
    expect(dashboardPage.costHistoryLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.costHistoryLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelCostHistoryMenu);
    expect(dashboardPage.activityLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.activityLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelActivityMenu);
    expect(dashboardPage.settingsLink.isDisplayed()).toBeTruthy();
    expect(dashboardPage.settingsLink.getText()).toBe(jsonLeftNav.leftPanelMenu.panelSettingsMenu);
  }

  //Method to verify the UX of left navigation panel menu icons
  verifyUXofLeftNavigationPanelMenuIcons(): any {
    expect(this.dashboardIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.projectsIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.librariesIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.reportingIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.costHistoryIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.activityIconLeftPanelMenu.isDisplayed()).toBeTruthy();
    expect(this.settingsIconLeftPanelMenu.isDisplayed()).toBeTruthy();
  }

  //Method to verify whether newly created project gets displayed after My project in second level navigation panel
  ensureNewlyCreatedProjectIsDisplayedAfterMyProjectInSecondLevelNavigationPanel(): void {
    primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    dashboardPage.projectsLink.click();
    browser.navigate().refresh();
    browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
    this.projectCollapseIcon.click();
    browser.sleep(6000);
    this.secondLevelNavigationLastCreatedProject.getText().then((retrievedProjectName) => {
      expect(retrievedProjectName).toBe(MyGlobals.newlyAddedProjectName);
    });
  }

  //Method to verify the presence of show more option in second level navigation panel
  verifyThePresenceOfShowMoreOptionInSecondLevelNavigationPanel(): void {
    primaryProjectPage.projectTiles.count().then((tileCount) => {
      MyGlobals.projectTileCount = tileCount;
      if (MyGlobals.projectTileCount < 6) {
        for (let i = MyGlobals.projectTileCount; i < 6; i++) {
          browser.sleep(5000);
          primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
          primaryProjectPage.ensureNewlyCreatedProjectIsDisplayedInProjectsPage();
        } this.projectCollapseIcon.click();
        expect(this.showMoreLessButton.isDisplayed()).toBeTruthy();
      }
      else {
        expect(this.showMoreLessButton.isDisplayed()).toBeTruthy();
      }
    });
  }
}