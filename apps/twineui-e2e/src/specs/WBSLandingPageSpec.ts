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
    wbsCreationWizard.createNewWBS(7);
    wbsLandingPage.verifyTheUXOfWBSLandingPage();
  });

  it("Name of WBS from creation wizard should be populated in the breadcrumb", () => {
    expect(wbsLandingPage.bcrumbWBSTableName.getText()).toBe(MyGlobals.newlyCreatedWBSName);
  });

  it("Applied hierarchy levels from creation wizard should be populated under the breadcrumb", () => {
    wbsLandingPage.appliedHierarchyLevelsFromTheCreationWizardShouldBePopulatedInTheLandingPage();
  });

  it("ABC", () => {
    wbsLandingPage.addMultipleChildrenUnderEachParentLevel();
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
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.ENTER);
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

  it("Description field should accept even a single character input", () => {
    browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textBoxInput.singleChar, protractor.Key.TAB);
    common.borderBottomWhite(wbsLandingPage.descField.get(1));
  });

  // it("On entering a single character into description field, Error message for minimum length has to be displayed on focus out", () => {
  //   common.ensureMinLengthErrMessageIsDisplayedOnFocusOut(wbsLandingPage.inputDescription.get(1), wbsLandingPage.descField.get(1), wbsLandingPage.descError);
  // });

  // it("Error message thrown for minimum length has to be retained until the user enters third character", () => {
  //   common.ensureMinLengthErrMessageIsDisplayedOnFocusOut(wbsLandingPage.inputDescription.get(1), wbsLandingPage.descField.get(1), wbsLandingPage.descError);
  // });

  // it("As soon as the user enters the third character, Error message displayed for minimum length should disappear", () => {
  //   common.ensureMinLengthErrorMessageDisappearsOnEnteringTheThirdCharacter(wbsLandingPage.inputDescription.get(1), wbsLandingPage.descField.get(1));
  // });

  it("Add level 3 button should be enabled after defining either code or description field", () => {
    common.retrieveColor(wbsLandingPage.levelRows.get(1), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.addLevelbutton.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonEnable);
  });

  it("User should be allowed to add a child under a parent by pressing the spacebar key when the add level button has the tab focus", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.SPACE);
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
    wbsLandingPage.levelNames.last().click().then(() => {
      browser.sleep(2000);
    })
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

  it("User should be able to edit the item code", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputCode.first(), 0, wbsLandingPage.codeField.first(), common.fnRandomChar());
  });

  it("User should be able to edit the description", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.first(), 0, wbsLandingPage.descField.first(), common.fnRandomChar());
  });

  it("For Level 1, The item code, if it exists, has to be unique among its siblings", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputCode.get(4), 4, wbsLandingPage.codeField.get(4), MyGlobals.wbsItemCode);
    common.borderBottomRed(wbsLandingPage.codeField.get(4));
    common.retrieveErrorString(wbsLandingPage.codeError, jsonWBSLandingPageData.errorString.duplicateCode);
  });

  it("User should be allowed to tab out of the code field when it has an error message associated with it", () => {
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    common.borderBottomRed(wbsLandingPage.codeField.get(4));
    common.retrieveErrorString(wbsLandingPage.codeError, jsonWBSLandingPageData.errorString.duplicateCode);
    common.borderBottomBlue(wbsLandingPage.descField.get(4));
  });

  it("For Level 1, If the code is not blank, the description need not be unique among its siblings", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(4), 4, wbsLandingPage.descField.get(4), MyGlobals.wbsItemDescription);
    common.borderBottomBlue(wbsLandingPage.descField.get(4));
    common.borderBottomRed(wbsLandingPage.codeField.get(4));
    common.retrieveErrorString(wbsLandingPage.codeError, jsonWBSLandingPageData.errorString.duplicateCode);
  });

  it("For Level 1, Item code should be case sensitive among its siblings", () => {
    const caseSensitiveInput = MyGlobals.wbsItemCode.toLowerCase()
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputCode.get(4), 4, wbsLandingPage.codeField.get(4), caseSensitiveInput);
    common.borderBottomBlue(wbsLandingPage.codeField.get(4));
  });

  it("Upon editing, no error message should be displayed when the user clears the code", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.get(4), 4);
    common.borderBottomBlue(wbsLandingPage.codeField.get(4));
  });

  // it("User should not be allowed to click away from the line item which has an error message associated with it", () => {
  //   wbsLandingPage.inputCode.first().click();
  //   common.retrieveColor(wbsLandingPage.levelRows.first(), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
  //   common.borderBottomRed(wbsLandingPage.descField.get(4));
  //   common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.requiredField);
  // });

  // it("Mandatory field error message has to be disappeared when the user type in a valid code or description", () => {
  //   wbsLandingPage.inputDescription.get(4).sendKeys(MyGlobals.wbsItemDescription);
  //   common.borderBottomBlue(wbsLandingPage.descField.get(4));
  //   wbsLandingPage.inputCode.first().click();
  // });

  it("For Level 1, If the code is blank, the description must be unique among its siblings", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.first(), 4);
    common.borderBottomBlue(wbsLandingPage.codeField.get(0));
    common.borderBottomRed(wbsLandingPage.descField.get(0));
    common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.duplicateDescription);
  });

  it("For Level 1, Description should be case sensitive among its siblings", () => {
    const caseSensitiveInput = MyGlobals.wbsItemDescription.toLowerCase()
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.first(), 0, wbsLandingPage.descField.first(), caseSensitiveInput);
    common.borderBottomBlue(wbsLandingPage.descField.first());
  });

  it("User should be able to add a new child under a parent by clicking on the add level button", () => {
    wbsLandingPage.addAChildUnderAParent(wbsLandingPage.addLevelbutton.get(3), 5, MyGlobals.existingLevelNamesList[1], wbsLandingPage.inputCode.get(5), common.fnRandomChar());
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(5), 5, wbsLandingPage.descField.get(5), common.fnRandomChar());
    expect(wbsLandingPage.expandCollapseIcon.get(4).isDisplayed()).toBeTruthy();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(2), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  });

  it("For Level 2 and Beyond, The item code, if it exists, has to be unique among its siblings in the current branch", () => {
    wbsLandingPage.addAChildUnderAParent(wbsLandingPage.addLevelbutton.get(3), 6, MyGlobals.existingLevelNamesList[1], wbsLandingPage.inputCode.get(6), MyGlobals.wbsItemCode);
    common.borderBottomRed(wbsLandingPage.codeField.get(6));
    common.retrieveErrorString(wbsLandingPage.codeError, jsonWBSLandingPageData.errorString.duplicateCode);
  });

  it("For Level 2 and Beyond, Item code should be case sensitive among its siblings in the current branch", () => {
    const caseSensitiveInput = MyGlobals.wbsItemCode.toLowerCase()
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputCode.get(6), 6, wbsLandingPage.codeField.get(6), caseSensitiveInput);
    common.borderBottomBlue(wbsLandingPage.codeField.get(6));
  });

  it("For Level 2 and Beyond, If the code is not blank, the description need not be unique among its siblings in the current branch", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(6), 6, wbsLandingPage.descField.get(6), MyGlobals.wbsItemDescription);
    common.borderBottomBlue(wbsLandingPage.descField.get(6));
  });

  it("User can have any number of branches in expanded state", () => {
    wbsLandingPage.expandCollapseIcon.first().click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(0), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
    wbsLandingPage.expandCollapseIcon.get(1).click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  });

  it("Upon editing, User should not be allowed to tab out of the description field when both the code and description are empty", () => {
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.get(3), 4)
    browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, protractor.Key.TAB);
    common.borderBottomRed(wbsLandingPage.descField.get(3));
    common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.requiredField);
  });

  it("When a subnode has an error message, User should not be allowed to collapse its immediate parent/grandparent/root node", () => {
    wbsLandingPage.expandCollapseIcon.first().click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  });

  it("When a subnode has an error message, User should be allowed to collapse its siblings in the current branch", () => {
    wbsLandingPage.expandCollapseIcon.get(1).click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
    expect(wbsLandingPage.levelRows.get(2).isDisplayed()).toBeFalsy();
  });

  it("When a node/subnode of a hierarchy set has an error message, User should be allowed to collapse the other hierarchy sets across the given WBS Table", () => {
    wbsLandingPage.expandCollapseIcon.get(4).click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(2), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
    expect(wbsLandingPage.levelRows.get(5).isDisplayed()).toBeFalsy();
    expect(wbsLandingPage.levelRows.get(6).isDisplayed()).toBeFalsy();
  });

  it("When a node/subnode of a hierarchy set has an error message, User should be allowed to expand the other hierarchy sets across the given WBS Table", () => {
    wbsLandingPage.expandCollapseIcon.get(4).click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.get(2), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
    expect(wbsLandingPage.levelRows.get(5).isDisplayed()).toBeTruthy();
    expect(wbsLandingPage.levelRows.get(6).isDisplayed()).toBeTruthy();
  });

  it("A subnode of the same level across different hierarchy sets can have duplicate description", () => {
    wbsLandingPage.inputDescription.get(3).sendKeys(MyGlobals.wbsItemDescription);
    common.borderBottomBlue(wbsLandingPage.descField.get(3));
  });

  it("A subnode of the same level across different hierarchy sets can have duplicate code", () => {
    wbsLandingPage.inputCode.get(3).sendKeys(MyGlobals.wbsItemCode);
    common.borderBottomBlue(wbsLandingPage.codeField.get(3));
    common.borderBottomWhite(wbsLandingPage.descField.get(3));
  });

  it("For Level 2 and beyond, If the code is blank, the description must be unique among its siblings in the current branch", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(1), 1, wbsLandingPage.descField.get(1), MyGlobals.wbsItemDescription);
    common.clearTextUsingBackspace(wbsLandingPage.inputCode.get(3), 4);
    common.borderBottomRed(wbsLandingPage.descField.get(3));
    common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.duplicateDescription);
  });

  it("User should be allowed to access the more button even when there are error messages across the given WBS table", () => {
    wbsLandingPage.retrieveLevelRowCountBeforeAdditionDeletion();
    wbsLandingPage.moreButton.get(1).click();
    expect(wbsLandingPage.moreMenu.get(1).isDisplayed()).toBeTruthy();
  });

  it("Verify the content of more menu item", () => {
    expect(wbsLandingPage.moreMenuItems.get(1).getText()).toBe(jsonWBSLandingPageData.expectedText.moreMenuItem);
  });

  it("Clicking away from the more button should close the more menu", () => {
    wbsLandingPage.bcrumbWBSTableName.click();
    expect(wbsLandingPage.moreMenu.get(1).isDisplayed()).toBeFalsy();
  });

  it("Clicking on the more button should open the more menu if it is closed and close the more menu if it is opened", () => {
    common.clickOnComboBoxToOpenOrCloseDropDownList(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenu.get(1));
  });

  it("Pressing the enter key when the more button has the focus should open the more menu if it is closed and close the moremenu if it is opened", () => {
    common.validateKeyboardAccessibilityOfComboBox(wbsLandingPage.addLevelbutton.get(1), protractor.Key.ENTER, wbsLandingPage.moreMenu.get(1));
  });

  it("Pressing the spacebar key when the more button has the focus should open the more menu if it is closed and close the moremenu if it is opened", () => {
    common.validateKeyboardAccessibilityOfComboBox(wbsLandingPage.addLevelbutton.get(1), protractor.Key.SPACE, wbsLandingPage.moreMenu.get(1));
  });

  it("Verify the UX of delete confirmation modal", () => {
    wbsLandingPage.moreButton.get(1).click();
    common.verifyUXOfConfirmDeleteModal(wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.modal, wbsLandingPage.confirmDeleteModalHeader.get(1), jsonWBSLandingPageData.expectedText.modalHeader, wbsLandingPage.deleteTextInputField.get(1), wbsLandingPage.confirmDeleteModalDescription.get(1), jsonWBSLandingPageData.expectedText.modalDescription, wbsLandingPage.typedeleteLabel.get(1), jsonWBSLandingPageData.expectedText.typeDeleteLabel, wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1));
  });

  it("Clicking on the cancel button should close the modal", () => {
    wbsLandingPage.cancelButton.get(1).click();
    expect(wbsLandingPage.modal.get(1).isDisplayed()).toBeFalsy();
  });

  //Clicking away from the modal, enter/spacebar on cancel button

  it("Verify that Delete option is enabled only upon entering valid text", () => {
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1), jsonCommon.modalInputText.deleteUppercase, true);
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1), jsonCommon.modalInputText.deleteLowercase, true);
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1), jsonCommon.modalInputText.deleteTextWithLeadingTrailingSpace, true);
  });

  it("Delete option should not be enabled upon entering invalid text", () => {
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1), jsonCommon.textBoxInput.inputAlphanumeric, false);
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1), jsonCommon.textBoxInput.specialCharacters, false);
    common.verifyDeleteIsEnabledOnlyUponEnteringValidText(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.cancelButton.get(1), " ", false);
  });

  it("User should be able to delete a WBS item", () => {
    common.deleteAWBSItemOrACostLibrary(wbsLandingPage.moreButton.get(1), wbsLandingPage.moreMenu.get(1), wbsLandingPage.moreMenuItems.get(1), wbsLandingPage.deleteButton.get(1), wbsLandingPage.deleteSnackbar, jsonWBSLandingPageData.expectedText.deleteSnackbar);
  });

  it("Make sure that upon deleting a parent node all its child nodes get deleted", () => {
    wbsLandingPage.retrieveLevelRowCountAfterAdditionDeletion().then(() => {
      expect(MyGlobals.levelRowCountAfterAdditionDeletion).toEqual(MyGlobals.levelRowCountBeforeAdditionDeletion - 2);
    });
  });

  it("Duplicate description error message displayed should disappear upon deleting any of the existing duplicate WBS item", () => {
    common.borderBottomGrey(wbsLandingPage.descField.get(1));
    wbsLandingPage.expandCollapseIcon.first().click();
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
    expect(wbsLandingPage.levelRows.get(1).isDisplayed()).toBeFalsy();
  });

  it("Any parent node which is in the collapsed state should expand get expanded upon adding a child to it", () => {
    wbsLandingPage.addAChildUnderAParent(wbsLandingPage.addLevelbutton.first(), 1, MyGlobals.existingLevelNamesList[1], wbsLandingPage.inputDescription.get(2), MyGlobals.wbsItemDescription);
    common.retrieveElementAttributeValueAndCompareItWithExpected(wbsLandingPage.fontIconChevron.first(), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
    expect(wbsLandingPage.levelRows.get(1).isDisplayed()).toBeTruthy();
    common.borderBottomRed(wbsLandingPage.descField.get(2));
    common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.duplicateDescription);
  });

  it("For Level 2 and beyond, Description should be case sensitive among its siblings in the current branch", () => {
    const caseSensitiveInput = MyGlobals.wbsItemDescription.toLowerCase();
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(2), 2, wbsLandingPage.descField.get(2), caseSensitiveInput);
    common.borderBottomBlue(wbsLandingPage.descField.get(2));
  });

  it("For Level 2 and beyond, If the code is blank, the description must be unique among its siblings in the current branch", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(1), 1, wbsLandingPage.descField.get(1), MyGlobals.wbsItemDescription);
    common.borderBottomRed(wbsLandingPage.descField.get(1));
    common.retrieveErrorString(wbsLandingPage.descError, jsonWBSLandingPageData.errorString.duplicateDescription);
  });

  it("For Level 2 and Beyond, Duplicate description error message displayed among its siblings should disappear when the user types in a valid code into the code field", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputCode.get(1), 1, wbsLandingPage.codeField.get(1), MyGlobals.wbsItemCode);
    common.borderBottomBlue(wbsLandingPage.codeField.get(1));
    common.borderBottomGrey(wbsLandingPage.descField.get(1));
    wbsLandingPage.retrieveLevelRowCountBeforeAdditionDeletion();
  });

  it("For Level 2 and Beyond, The item code, if it exists, has to be unique among its siblings in the current branch", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputCode.get(2), 2, wbsLandingPage.codeField.get(2), MyGlobals.wbsItemCode);
    common.borderBottomRed(wbsLandingPage.codeField.get(2));
    common.retrieveErrorString(wbsLandingPage.codeError, jsonWBSLandingPageData.errorString.duplicateCode);
  });

  it("Error message displayed for duplicate code among its siblings should be retained until the user fixes it", () => {
    wbsLandingPage.editAnItemCodeOrDescription(wbsLandingPage.inputDescription.get(2), 2, wbsLandingPage.descField.get(2), jsonCommon.textBoxInput.input201Characters);
    common.borderBottomRed(wbsLandingPage.descField.get(2));
    common.retrieveErrorString(wbsLandingPage.descError, jsonCommon.errorString.maxLength200char);
    common.borderBottomRed(wbsLandingPage.codeField.get(2));
  });

  it("User should be allowed to delete a WBS item when it has an error message associated with it", () => {
    common.deleteAWBSItemOrACostLibrary(wbsLandingPage.moreButton.get(2), wbsLandingPage.moreMenu.get(2), wbsLandingPage.moreMenuItems.get(2), wbsLandingPage.deleteButton.get(2), wbsLandingPage.deleteSnackbar, jsonWBSLandingPageData.expectedText.deleteSnackbar);
    wbsLandingPage.retrieveLevelRowCountAfterAdditionDeletion().then(() => {
      expect(MyGlobals.levelRowCountAfterAdditionDeletion).toEqual(MyGlobals.levelRowCountBeforeAdditionDeletion - 1);
    });
  });

});