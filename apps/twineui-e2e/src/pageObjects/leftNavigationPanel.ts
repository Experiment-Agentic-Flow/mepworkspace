import { browser, by, element } from 'protractor';
import { PrimaryProjectPage } from '../pageObjects/primaryProjectPage';
import { BrowserWaitHelper } from '../utils/browserWaitHelper.util';
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { Common } from '../utils/common.util';

const jsonLeftNav = require('../testData/leftNavigationPanelData.json');
const primaryProjectPage = new PrimaryProjectPage();
const browserWaitHelper = new BrowserWaitHelper();
const common = new Common();

export class LeftNavigationPanel {

  hamburgerIcon = element(by.css("div[class='icon-div']"));
  companyNameText = element(by.css("div[class='flexColumnStatic companyName']"));
  companyImage = element(by.css("div[class='flexRowStatic flexColumnContainer header companyMenuImage']"));
  dashboardLink = element(by.id("navmenu-dashboard"));
  dashboardIconLeftNavMenu = element(by.css("mat-icon[title='Dashboard']"));
  projectsLink = element(by.id("navmenu-projects"));
  projectsIconLeftNavMenu = element(by.css("mat-icon[title='Projects']"));
  secondLevelNavigationDefaultProject = element(by.css("span[id='myProject']"));
  secondLevelNavigationExistingProject = element(by.id("project"));
  secondLevelNavigationLastCreatedProject = element.all(by.css("span[id='project']")).get(0);
  secondLevelNavigationPanelScrollbar = element(by.css("div[class='flexColumnFill flexRowContainer navmenu-scrollbar']"));
  librariesLink = element(by.css("div[ng-reflect-router-link='/libraries']"));
  librariesIconLeftNavMenu = element(by.css("div > div > a > mat-icon[title='Libraries']"));
  selectedMenuItemLeftBorder = element(by.css("div[class='flexRowStatic nav-item nav-item-selected']"));
  reportingLink = element(by.id("navmenu-reporting"));
  reportingIconLeftNavMenu = element(by.id("Reporting")).element(by.css("mat-icon[title='Reporting']"));
  costHistoryLink = element(by.id("navmenu-costhistory"));
  costHistoryIconLeftNavMenu = element(by.id("Cost History")).element(by.css("mat-icon[title='Cost History']"));
  activityLink = element(by.id("navmenu-activity"));
  activityIconLeftNavMenu = element(by.id("Activity")).element(by.css("mat-icon[title='Activity']"));
  settingsLink = element(by.id("navmenu-settings"));
  settingsIconLeftNavMenu = element(by.id("Settings")).element(by.css("mat-icon[title='Settings']"));
  costLibrariesLink = element(by.css("div[ng-reflect-router-link='/libraries']"));
  showMoreLessButton = element(by.css("div[class='showMore']"));
  projectsExpandIcon = element(by.css("mat-icon[class='icon project-material-icons alignIcon mat-icon mat-icon-no-color']"));
  projectsCollapseIcon = element(by.css("mat-icon[class='project-material-icons alignIcon mat-icon icon mat-icon-no-color']"));

  //Method to verify the UX of left navigation panel in default state
  verifyUXOfLeftNavPanelInDefaultState(): void {
    expect(this.companyImage.isDisplayed()).toBeTruthy();
    expect(this.companyNameText.getText()).toBe(jsonLeftNav.leftPanelMenuItems.companyName);
    common.verifyUXOfLeftMenuItems(this.dashboardLink, this.dashboardIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.dashboard, jsonLeftNav.colorCode.menuIconSelectedColor);
    common.verifySelectedMenuItemBorderColour(this.dashboardIconLeftNavMenu, jsonLeftNav.colorCode.selectedMenuItemBorderColour);
    common.verifyUXOfLeftMenuItems(this.projectsLink, this.projectsIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.projects, jsonLeftNav.colorCode.menuIconDefaultColor);
    common.verifyUXOfLeftMenuItems(this.librariesLink, this.librariesIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.libraries, jsonLeftNav.colorCode.menuIconDefaultColor);
    common.verifyUXOfLeftMenuItems(this.reportingLink, this.reportingIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.reporting, jsonLeftNav.colorCode.menuIconDefaultColor);
    common.verifyUXOfLeftMenuItems(this.costHistoryLink, this.costHistoryIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.costHistory, jsonLeftNav.colorCode.menuIconDefaultColor);
    common.verifyUXOfLeftMenuItems(this.activityLink, this.activityIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.activity, jsonLeftNav.colorCode.menuIconDefaultColor);
    common.verifyUXOfLeftMenuItems(this.settingsLink, this.settingsIconLeftNavMenu, jsonLeftNav.leftPanelMenuItems.settings, jsonLeftNav.colorCode.menuIconDefaultColor);
  }

  //Method to verify whether newly created project gets displayed after My project in second level navigation panel
  ensureNewlyCreatedProjectIsDisplayedAfterMyProjectInSecondLevelNavigationPanel(): void {
    primaryProjectPage.createNewProjectWithDynamicNameFromPrimaryProjectsPage();
    this.projectsLink.click();
    browser.navigate().refresh();
    browserWaitHelper.waitForElement(primaryProjectPage.allProjectsHeader);
    this.projectsCollapseIcon.click();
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
        } 
        this.projectsCollapseIcon.click();
        expect(this.showMoreLessButton.isDisplayed()).toBeTruthy();
      }
      else {
        expect(this.showMoreLessButton.isDisplayed()).toBeTruthy();
      }
    });
  }
}