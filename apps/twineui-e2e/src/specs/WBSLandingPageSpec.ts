import { WBSCreationWizard } from "../pageObjects/wbsCreationWizardPage";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { WBSLandingPage } from "../pageObjects/wbsLandingPage";
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { LoginPage } from "../pageObjects/loginPage";
import { NavigationHelper } from "../utils/navigationHelper.util";
import { browser, protractor } from "protractor";
import { Common } from "../utils/common.util";
import { SystemLevelTables } from "../pageObjects/systemLevelTable";

const params = browser.params;
const loginPage = new LoginPage();
const myGlobals = new MyGlobals();
const common = new Common();
const navigationHelper = new NavigationHelper();
const wbsCreationWizard = new WBSCreationWizard();
const wbsLandingPage = new WBSLandingPage();
const systemLevelTables = new SystemLevelTables();
const browserWaitHelper = new BrowserWaitHelper();

const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');
const jsonSystemLevelTable = require('../testData/systemLevelTableData.json');
const jsonCommon = require('../testData/commonData.json');
const jsonWBSLandingPageData = require('../testData/wbsLandingPageData.json');

describe('WBS Landing Page', () => {

  it('User should be able to sign in to twine with valid credentials', () => {
    loginPage.login(params.username, params.password);
  });

  it('Select libraries from left navigation panel to navigate to Cost libraries & System level tables page', () => {
    navigationHelper.navigateToCostLibrariesPage();
  });

  it("Verify the UX of WBS Landing Page", () => {
    wbsCreationWizard.createNewWBS(3);
    wbsLandingPage.verifyTheUXOfWBSLandingPage();
  });

  it("Name of WBS from creation wizard should be populated in the breadcrumb", () => {
    expect(wbsLandingPage.bcrumbWBSTableName.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it("Applied hierarchy levels from creation wizard should be populated under the breadcrumb", () => {
    wbsLandingPage.appliedHierarchyLevelsFromTheCreationWizardShouldBePopulatedInTheLandingPage();
  });

  it("By default, Root level row should be displayed in the table with the default cursor focus in the code field", () => {
    expect(wbsLandingPage.levelNames.first().getText()).toBe(MyGlobals.existingLevelNamesList[0]);
    common.borderBottomBlue(wbsLandingPage.codeField);
  });

  // it("User should be able to navigate to libraries landing page through the breadcrumb", () => {
  //   wbsLandingPage.breadcrumb.click();
  //   browserWaitHelper.waitForTextToBePresentInElement(systemLevelTables.systemLevelTableHeader, jsonSystemLevelTable.systemLevelTableComponents.SLTSectionHeader);
  // });

  it("Add level button of root level row should be in disabled state by default", () => {
    wbsLandingPage.verifyTheUXOfAddLevelButton(0, jsonWBSLandingPageData.buttonText.addLevel2);
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.addLevelbutton.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonDisable);
  });

  it("Root level row should not be displayed with expand/collapse icon until the user adds at least one child to it", () => {
    expect(wbsLandingPage.expandCollapseIcon.first().isDisplayed()).toBeFalsy();
  });

  it("User should not be allowed to tab out of the description field without entering either code or description", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB).then(() => {
      common.borderBottomRed(wbsLandingPage.descField.first());
      common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.requiredField);
    });
  });

  it("User should not be allowed to add any new level without defining the existing set of hierarchy", () => {
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevel1Btn);
  });

  it("Code field should accept upto 30 characters", () => {
    wbsLandingPage.inputCode.first().sendKeys(jsonCommon.textBoxInput.input30Characters);
    common.borderBottomWhite(wbsLandingPage.descField.first());
    common.borderBottomBlue(wbsLandingPage.codeField.first());
  });

  it("Code field must be no more than 30 characters long", () => {
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
    common.borderBottomRed(wbsLandingPage.codeField.first());
    common.retrieveErrorString(wbsLandingPage.codeError, jsonCommon.errorString.maxLength30char);
  });

  it("User should not be allowed to access any of the add level buttons when is there is an error in any of the code fields", () => {
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevel1Btn);
  });

  it("Code field - Keystroke should be stopped upon reaching the max length plus one", () => {
    common.ensureKeystrokeStopsOnReachingMaxLengthPlus1(wbsLandingPage.inputCode.first(), wbsLandingPage.codeField.first(), wbsLandingPage.codeError, jsonCommon.errorString.maxLength30char, "title", 31);
  });

  it("Verify that on clearing a 31st character, Error message displayed for max length under code field should disappear", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.first(), 1);
    common.borderBottomBlue(wbsLandingPage.codeField.first());
  });

  it("Code field should accept alphanumeric characters", () => {
    browser.sleep(2000);
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.first(), 30);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.inputAlphanumeric);
    common.borderBottomBlue(wbsLandingPage.codeField.first());
  });

  it("Code field should accept all the special characters", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.first(), 30);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.specialCharacters);
    common.borderBottomBlue(wbsLandingPage.codeField.first());
  });

  it("Add level 2 button should be enabled only after defining either code or description field", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB).then(() => {
      browser.sleep(3000);
      common.retrieveColor(wbsLandingPage.levelRows.first(), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
      common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.addLevelbutton.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonEnable);
    });
  });

  it("Code field - Leading and trailing spaces should get trimmed", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.first(), 30);
    wbsLandingPage.inputCode.first().sendKeys(jsonCommon.textBoxInput.singleCharWithLeadingAndTrailingSpace, protractor.Key.TAB).then(() => {
      browser.sleep(2000);
      common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.inputCode.first(), "ng-reflect-model", jsonCommon.textBoxInput.singleChar);
    })
  });

  it("User should be allowed to enter a valid code", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.first(), 1);
    wbsLandingPage.inputCode.first().sendKeys(common.fnRandomChar(), protractor.Key.TAB);
  });

  it("User should be allowed to add a child under a parent by pressing the enter key when the add level button has the tab focus", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB, protractor.Key.ENTER);
    wbsLandingPage.verifyUXOfNewlyAddedLevelRow(1, MyGlobals.existingLevelNamesList[1]);
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.addLevelbutton.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonDisable);
  })

  it("Expand/Collapse icon for a parent level has to be displayed only when it has at least one child under it", () => {
    expect(wbsLandingPage.expandCollapseIcon.first().isDisplayed()).toBeTruthy();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  });

  it("Each node should have an option to add a child under it except the leaf node", () => {
    wbsLandingPage.verifyTheUXOfAddLevelButton(1, jsonWBSLandingPageData.buttonText.addLevel3);
  });

  it("User should be allowed to tab out of the code field by leaving it blank", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    common.borderBottomBlue(wbsLandingPage.descField.get(1));
    common.borderBottomWhite(wbsLandingPage.codeField.get(1));
  });

  it("On entering a single character into description field, Error message for minimum length has to be displayed on focus out", () => {
    common.ensureMinLengthErrMessageIsDisplayedOnFocusOut(wbsLandingPage.inputDescription.get(1), wbsLandingPage.descField.get(1), wbsLandingPage.descError);
  });

  it("Error message thrown for minimum length has to be retained until the user enters third character", () => {
    common.ensureMinLengthErrMessageIsDisplayedOnFocusOut(wbsLandingPage.inputDescription.get(1), wbsLandingPage.descField.get(1), wbsLandingPage.descError);
  });

  it("As soon as the user enters the third character, Error message displayed for minimum length should disappear", () => {
    common.ensureMinLengthErrorMessageDisappearsOnEnteringTheThirdCharacter(wbsLandingPage.inputDescription.get(1), wbsLandingPage.descField.get(1));
  });

  it("Add level 3 button should be enabled after defining either code or description field", () => {
    common.retrieveColor(wbsLandingPage.levelRows.get(1), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.addLevelbutton.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonEnable);
  });

  it("User should be allowed to add a child under a parent by pressing the spacebar key when the add level button has the tab focus", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.SPACE);
    wbsLandingPage.verifyUXOfNewlyAddedLevelRow(2, MyGlobals.existingLevelNamesList[2]);
  });

  it("Expand/Collapse icon for a parent level has to be displayed only when it has at least one child under it", () => {
    expect(wbsLandingPage.expandCollapseIcon.get(1).isDisplayed()).toBeTruthy();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  });

  it("Leaf node should not have expand/collapse icon", () => {
    expect(wbsLandingPage.expandCollapseIcon.get(2).isDisplayed()).toBeFalsy();
  });

  // it("None of the parent level in the current branch should be allowed to collapse")

  it("User should not be allowed to click away from the code and description fields without defining any one of those with a valid entry", () => {
    wbsLandingPage.expandCollapseIcon.first().click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
    common.borderBottomRed(wbsLandingPage.descField.last());
    common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.requiredField);
  });

  it("User should not be allowed to add any new level without defining the existing set of hierarchy", () => {
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevel1Btn);
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevelbutton.first());
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevelbutton.get(1));
  });

  it("Description field should accept upto 200 characters", () => {
    wbsLandingPage.inputDescription.get(2).sendKeys(jsonCommon.textBoxInput.input200Characters);
    common.borderBottomBlue(wbsLandingPage.descField.get(2));
  });

  it("Description field must be no more than 200 characters long", () => {
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar);
    common.borderBottomRed(wbsLandingPage.descField.get(2));
    common.retrieveErrorString(wbsLandingPage.descError, jsonCommon.errorString.maxLength200char);
  });

  it("User should not be allowed to access any of the add level buttons when is there is an error in any of the description fields", () => {
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevel1Btn);
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevelbutton.first());
    wbsLandingPage.addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(wbsLandingPage.addLevelbutton.get(1));
  });

  it("Description field - Keystroke should be stopped upon reaching the max length plus one", () => {
    common.ensureKeystrokeStopsOnReachingMaxLengthPlus1(wbsLandingPage.inputDescription.get(2), wbsLandingPage.descField.get(2), wbsLandingPage.descError, jsonCommon.errorString.maxLength200char, "title", 201);
  });

  it("Verify that on clearing a 201st character, Error message displayed for max length under description field should disappear", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputDescription.get(2), 1);
    common.borderBottomBlue(wbsLandingPage.descField.get(2));
  });

  it("Description field should accept alphanumeric characters", () => {
    browser.sleep(2000);
    common.clearTextUsingBackspace(wbsLandingPage.inputDescription.get(2), 200);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.inputAlphanumeric);
    common.borderBottomBlue(wbsLandingPage.descField.get(2));
  });

  it("Description field should accept all the special characters", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputDescription.get(2), 200);
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.specialCharacters);
    common.borderBottomBlue(wbsLandingPage.descField.get(2));
  });

  it("Clicking away from code and description field after defining any one of those with valid entry should save the line item", () => {
    wbsLandingPage.levelNames.last().click();
    common.retrieveColor(wbsLandingPage.levelRows.get(2), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
  });

  it("Description field - Leading and trailing spaces should get trimmed", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputDescription.get(2), 30);
    wbsLandingPage.inputDescription.get(2).sendKeys(jsonCommon.textBoxInput.singleCharWithLeadingAndTrailingSpace, protractor.Key.TAB).then(() => {
      browser.sleep(2000);
      common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.inputDescription.get(2), "ng-reflect-model", jsonCommon.textBoxInput.singleChar);
    });
  });

  it("User should be allowed to enter a valid description", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputDescription.get(2), 1);
    wbsLandingPage.inputDescription.get(2).sendKeys(common.fnRandomChar(), protractor.Key.TAB);
  });

  it("User should be able to collapse any of the parent level by clicking on the respective expand/collpase icon", () => {
    wbsLandingPage.expandCollapseIcon.get(1).click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
  });

  it("User should be able to expand any of the parent level by clicking on the respective expand/collpase icon", () => {
    wbsLandingPage.expandCollapseIcon.get(1).click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  });

  it("Each parent level should expand in the order in which it was collapsed - Scenario 1", () => {
    wbsLandingPage.eachParentLevelShouldExpandInTheOrderInWhichItWasCollapsed1();
  });

  it("Each parent level should expand in the order in which it was collapsed - Scenario 2", () => {
    wbsLandingPage.eachParentLevelShouldExpandInTheOrderInWhichItWasCollapsed2();
  });

  it("Existing parent in the expanded state should get collapsed upon adding a new sibling of the same level", () => {
    wbsLandingPage.existingParentShouldGetCollapsedOnAddingANewSiblingOfTheSameLevel();
  });

  it("Existing root node in the expanded state should get collapsed upon adding a new sibling of the same level", () => {
    wbsLandingPage.existingRootNodeShouldGetCollapsedOnAddingANewSiblingOfTheSameLevel();
  });

  // it("User should able to add multiple children under each parent level", () => {
  //   wbsLandingPage.addAChildUnderAParent(wbsLandingPage.addLevelbutton.first(), 4, MyGlobals.existingLevelNamesList[1]);
  //   wbsLandingPage.verifyTheUXOfAddLevelButton(3, jsonWBSLandingPageData.buttonText.addLevel3);
  //   common.retrieveColor(wbsLandingPage.levelRows.get(4), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
  // });

});