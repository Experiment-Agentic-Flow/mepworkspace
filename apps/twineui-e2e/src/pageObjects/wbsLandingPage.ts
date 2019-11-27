import { element, by, browser, protractor } from "protractor";
import { BrowserWaitHelper } from "../utils/browserWaitHelper.util";
import { Libraries } from "./librariesPage";
import { MyGlobals } from "../../../../apps/twineui-e2e/globals";
import { Common } from "../utils/common.util";

const browserWaitHelper = new BrowserWaitHelper();
const libraries = new Libraries();
const common = new Common();

const jsonCostLibrarySectionData = require('../testData/costLibrarySectionData.json');
const jsonWBSLandingPageData = require('../testData/wbsLandingPageData.json');
const jsonCommon = require('../testData/commonData.json');

export class WBSLandingPage {
  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
  addLevel1Btn = element(by.id("wbs-level-addButton"));
  levelsApplied = element(by.className("hierarchy-levels-label"));
  codeColumnHeader = element(by.id("code"));
  descriptionColumnHeader = element(by.id("description"));
  unitColumnHeader = element(by.id("unit"));
  levelNames = element.all(by.className("col-auto wbs-text-medium text-truncate"));
  codeField = element.all(by.id("wbs-codeBar"));
  inputCode = element.all(by.css("input[id='wbs-code']"));
  inputDescription = element.all(by.css("input[id='wbs-desc']"));
  descField = element.all(by.id("wbs-descBar"));
  addLevelbutton = element.all(by.id("wbs-child-level-add"));
  addLevelButtonText = element.all(by.css("div[id='wbs-child-level-add'] div:nth-child(2) span"));
  levelRows = element.all(by.className("wbs-row row align-items-center pl-2 pr-2"));
  expandCollapseIcon = element.all(by.id("ExpandCollapseIcon"));
  fontIconChevron = element.all(by.css("div[id='ExpandCollapseIcon'] i"));
  descError = element(by.css("div[id='wbs-descError']"));
  codeError = element(by.css("div[id='wbs-codeError']"));
  moreButton = element.all(by.id("Wbs-more-menuButton"));
  moreMenu = element.all(by.id("Wbs-more-menuList"));
  // moreMenuIems = element.all(by.id("Wbs-more-menuList")).all(by.css("li a"));
  moreMenuItems = element.all(by.css("ul[id='Wbs-more-menuList'] li a"));
  modal = element.all(by.id("dialog-box"));
  confirmDeleteModalHeader = element.all(by.id("confirm-delete"));
  confirmDeleteModalDescription = element.all(by.id("confirm-permanently-delete"));
  typedeleteLabel = element.all(by.id("type-delete"));
  deleteTextInputField = element.all(by.id("delete-text"));
  cancelButton = element.all(by.css("primary-button[text='CANCEL']"));
  deleteButton = element.all(by.css("primary-button[text='DELETE'] button"));
  deleteSnackbar = element(by.css("tr td[class='snacktext']"));

  //Method to retrieve level row count before addition/deletion of cost center
  async retrieveLevelRowCountBeforeAdditionDeletion(): Promise<number> {
    await common.retrieveCount(this.levelRows);
    MyGlobals.levelRowCountBeforeAdditionDeletion = MyGlobals.retrievedCount;
    return MyGlobals.levelRowCountBeforeAdditionDeletion;
  };

  //Method to retrieve level row count after addition/deletion of cost center
  async retrieveLevelRowCountAfterAdditionDeletion(): Promise<number> {
    await common.retrieveCount(this.levelRows);
    MyGlobals.levelRowCountAfterAdditionDeletion = MyGlobals.retrievedCount;
    return MyGlobals.levelRowCountAfterAdditionDeletion;
  };

  //Method to verify the UX of WBS Landing page
  verifyTheUXOfWBSLandingPage(): void {
    browserWaitHelper.waitForTextToBePresentInElement(libraries.librariesHeader, jsonCostLibrarySectionData.headers.pageHeader);
    expect(this.breadcrumb.isDisplayed()).toBeTruthy();
    expect(this.gearIcon.isDisplayed()).toBeTruthy();
    expect(this.addLevel1Btn.isDisplayed()).toBeTruthy();
    this.verifyTheUXOfColumnHeaders();
    common.retrieveColor(this.levelRows.first(), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowEditState, jsonWBSLandingPageData.colourCodeRgba.levelRowEditState);
  };

  //Method to verify the UX of column headers
  verifyTheUXOfColumnHeaders(): void {
    expect(this.codeColumnHeader.getText()).toBe(jsonWBSLandingPageData.columnHeaders.code);
    expect(this.descriptionColumnHeader.getText()).toBe(jsonWBSLandingPageData.columnHeaders.description);
  };

  //Method to verify the UX of add level button
  verifyTheUXOfAddLevelButton(indexNumberAddLevel: number, expectedButtonText): void {
    expect(this.addLevelbutton.get(indexNumberAddLevel).isDisplayed()).toBeTruthy();
    expect(this.addLevelButtonText.get(indexNumberAddLevel).getText()).toBe(expectedButtonText);
    common.retrieveColor(this.addLevelButtonText.get(indexNumberAddLevel), 'color', jsonWBSLandingPageData.colourCodeRgb.addLevelButtonText, jsonWBSLandingPageData.colourCodeRgba.addLevelButtonText);
  };

  //Method to verify the UX of newly level row
  verifyUXOfNewlyAddedLevelRow(newlyAddedlevelRowIndexNumber: number, expectedLevelName): void {
    common.retrieveColor(this.levelRows.get(newlyAddedlevelRowIndexNumber), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowEditState, jsonWBSLandingPageData.colourCodeRgba.levelRowEditState);
    expect(this.expandCollapseIcon.get(newlyAddedlevelRowIndexNumber).isDisplayed()).toBeFalsy();
    expect(this.levelNames.get(newlyAddedlevelRowIndexNumber).getText()).toBe(expectedLevelName);
    common.borderBottomBlue(this.codeField.get(newlyAddedlevelRowIndexNumber));
  };

  //Method to make sure that the applied hierarchy levels from creation wizard is populated under the breadcrumb
  appliedHierarchyLevelsFromTheCreationWizardShouldBePopulatedInTheLandingPage(): void {
    this.levelsApplied.getText().then((retrievedString) => {
      const splittedString = retrievedString.split(": ");
      const retrievedLevelCount = Number.parseInt(splittedString[1]);
      expect(splittedString[0]).toBe(jsonWBSLandingPageData.labels.levelsApplied);
      expect(retrievedLevelCount).toBe(MyGlobals.appliedLevels);
    });
  };

  //Method to add a child under a parent level
  addAChildUnderAParent(addLevelNButton, newlyAddedlevelRowIndexNumber: number, expectedLevelName, textInputField, inputText): void {
    addLevelNButton.click();
    this.verifyUXOfNewlyAddedLevelRow(newlyAddedlevelRowIndexNumber, expectedLevelName);
    textInputField.sendKeys(inputText, protractor.Key.TAB, protractor.Key.TAB).then(() => {
      browser.sleep(2000);
      textInputField.getAttribute('id').then((value) => {
        if (value === 'wbs-code') {
          textInputField.getAttribute('title').then((retrievedText) => {
            MyGlobals.wbsItemCode = retrievedText;
            return MyGlobals.wbsItemCode;
          });
        } else {
          textInputField.getAttribute('title').then((retrievedText) => {
            MyGlobals.wbsItemDescription = retrievedText;
            return MyGlobals.wbsItemDescription;
          });
        }
      });
    });
  };

  // //Method to add multiple child under a parent level
  // addMultipleChildUnderAParentLevel(addLevelButtonIndexNumber:number, noOfChildsToBeAdded: number): void {
  //   for (let i = 1; i <= noOfChildsToBeAdded; i++) {
  //     this.addLevelbutton.get(addLevelButtonIndexNumber).click();
  //     this.verifyUXOfNewlyAddedLevelRow(newlyAddedlevelRowIndexNumber, expectedLevelName);
  //     textInputField.sendKeys(inputText, protractor.Key.TAB, protractor.Key.TAB).then(() => {
  //       browser.sleep(2000);
  //       textInputField.getAttribute('id').then((value) => {
  //         if (value === 'wbs-code') {
  //           textInputField.getAttribute('title').then((retrievedText) => {
  //             MyGlobals.wbsItemCode = retrievedText;
  //             return MyGlobals.wbsItemCode;
  //           });
  //         } else {
  //           textInputField.getAttribute('title').then((retrievedText) => {
  //             MyGlobals.wbsItemDescription = retrievedText;
  //             return MyGlobals.wbsItemDescription;
  //           });
  //         }
  //       });
  //     });
  //   }
  // }

  //Method to add multiple children under each parent level
  addMultipleChildrenUnderEachParentLevel(): void {
    jasmine.DEFAULT_TIMEOUT_INTERVAL = 12000000
    browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar(), protractor.Key.TAB, protractor.Key.TAB);
    for (let i = 0; i <= 150; i++) { 
      for (let j = 0; j < 6; j++) {
        browser.sleep(5000);
        this.addLevelbutton.get(i + j).click();
        browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar(), protractor.Key.TAB, protractor.Key.TAB);
      }
      browser.sleep(5000);
      this.addLevel1Btn.click();
      browser.driver.switchTo().activeElement().sendKeys(common.fnRandomChar(), protractor.Key.TAB, protractor.Key.TAB);
    };
  };

  //Method to edit an item code or description
  editAnItemCodeOrDescription(textInputField, rowInEditStateIndexNumber: number, textInputFieldInEditStateBorderBottom, inputText): void {
    textInputField.click();
    common.retrieveColor(this.levelRows.get(rowInEditStateIndexNumber), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowEditState, jsonWBSLandingPageData.colourCodeRgba.levelRowEditState);
    common.borderBottomBlue(textInputFieldInEditStateBorderBottom);
    textInputField.clear();
    common.borderBottomBlue(textInputFieldInEditStateBorderBottom);
    textInputField.sendKeys(inputText, protractor.Key.TAB, protractor.Key.TAB).then(() => {
      browser.sleep(2000);
      textInputField.getAttribute('id').then((value) => {
        if (value === 'wbs-code') {
          textInputField.getAttribute('title').then((retrievedText) => {
            MyGlobals.wbsItemCode = retrievedText;
            return MyGlobals.wbsItemCode;
          });
        } else {
          textInputField.getAttribute('title').then((retrievedText) => {
            MyGlobals.wbsItemDescription = retrievedText;
            return MyGlobals.wbsItemDescription;
          });
        }
      });
    });
  };

  //Method to expand/collpase a parent level by pressing enter/spacebar key when the respective expand/collapse icon has the tab focus
  expandOrCollapseAParentUsingEnterOrSpacebarKey(previousFocusableEle, key, chevronIconIndex: number, expectedChevronIconState): void {
    previousFocusableEle.sendKeys(protractor.Key.TAB, key);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(chevronIconIndex), "ng-reflect-ng-class", expectedChevronIconState);
  };

  //Method to make sure that each parent level is expanded in the order in which it was collapsed - Scenario 1
  eachParentLevelShouldExpandInTheOrderInWhichItWasCollapsed1(): void {
    this.expandOrCollapseAParentUsingEnterOrSpacebarKey(this.moreButton.first(), protractor.Key.ENTER, 1, jsonWBSLandingPageData.elementAttributeValue.collapse);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(0), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
    this.expandOrCollapseAParentUsingEnterOrSpacebarKey(this.addLevel1Btn, protractor.Key.SPACE, 0, jsonWBSLandingPageData.elementAttributeValue.collapse);
    this.expandOrCollapseAParentUsingEnterOrSpacebarKey(this.addLevel1Btn, protractor.Key.ENTER, 0, jsonWBSLandingPageData.elementAttributeValue.expand);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
    this.expandOrCollapseAParentUsingEnterOrSpacebarKey(this.moreButton.first(), protractor.Key.SPACE, 1, jsonWBSLandingPageData.elementAttributeValue.expand);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(0), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  };

  //Method to make sure that each parent level is expanded in the order in which it was collapsed - Scenario 2
  eachParentLevelShouldExpandInTheOrderInWhichItWasCollapsed2(): void {
    this.expandOrCollapseAParentUsingEnterOrSpacebarKey(this.addLevel1Btn, protractor.Key.SPACE, 0, jsonWBSLandingPageData.elementAttributeValue.collapse);
    this.expandOrCollapseAParentUsingEnterOrSpacebarKey(this.addLevel1Btn, protractor.Key.ENTER, 0, jsonWBSLandingPageData.elementAttributeValue.expand);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
  };

  //Method to make sure that the existing parent in the expanded state gets collapsed upon adding a new sibling of the same level
  existingParentShouldGetCollapsedOnAddingANewSiblingOfTheSameLevel(): void {
    this.addAChildUnderAParent(this.addLevelbutton.first(), 3, MyGlobals.existingLevelNamesList[1], this.inputCode.get(3), common.fnRandomChar());
    expect(this.levelRows.get(2).isDisplayed()).toBeFalsy();
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(1), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(0), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.expand);
    this.verifyTheUXOfAddLevelButton(2, jsonWBSLandingPageData.buttonText.addLevel3);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.addLevelbutton.get(2), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonEnable);
    common.retrieveColor(this.levelRows.get(3), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
  };

  //Method to make sure that the existing root node in the expanded state gets collapsed upon adding a new sibling of the same level
  existingRootNodeShouldGetCollapsedOnAddingANewSiblingOfTheSameLevel(): void {
    this.addAChildUnderAParent(this.addLevel1Btn, 4, MyGlobals.existingLevelNamesList[0], this.inputCode.get(4), common.fnRandomChar());
    expect(this.levelRows.get(1).isDisplayed()).toBeFalsy();
    expect(this.levelRows.get(2).isDisplayed()).toBeFalsy();
    expect(this.levelRows.get(3).isDisplayed()).toBeFalsy();
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.fontIconChevron.get(0), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.collapse);
    this.verifyTheUXOfAddLevelButton(3, jsonWBSLandingPageData.buttonText.addLevel2);
    common.retrieveElementAttributeValueAndCompareItWithExpected(this.addLevelbutton.get(3), "ng-reflect-ng-class", jsonWBSLandingPageData.elementAttributeValue.addLevelButtonEnable);
    common.retrieveColor(this.levelRows.get(4), 'background-color', jsonWBSLandingPageData.colourCodeRgb.levelRowDefaultState, jsonWBSLandingPageData.colourCodeRgba.levelRowDefaultState);
  };

  //Method to make sure that the user is not allowed to add any new level when there is an error message in the page
  addLevelButtonShouldNotBeAccessibleWhenThereIsAnError(addLevelButton): void {
    this.retrieveLevelRowCountBeforeAdditionDeletion();
    this.descError.isPresent().then(isDescError => {
      if (isDescError === true) {
        browser.driver.actions().mouseMove(addLevelButton).click().perform()
        this.retrieveLevelRowCountAfterAdditionDeletion().then(() => {
          expect(MyGlobals.levelRowCountAfterAdditionDeletion).toEqual(MyGlobals.levelRowCountBeforeAdditionDeletion);
        });
      }
      else {
        this.codeError.isPresent().then(isCodeError => {
          if (isCodeError === true) {
            browser.driver.actions().mouseMove(addLevelButton).click().perform()
            this.retrieveLevelRowCountAfterAdditionDeletion().then(() => {
              expect(MyGlobals.levelRowCountAfterAdditionDeletion).toEqual(MyGlobals.levelRowCountBeforeAdditionDeletion);
            });
          }
          else {
            browser.driver.actions().mouseMove(addLevelButton).click().perform()
            this.retrieveLevelRowCountAfterAdditionDeletion().then(() => {
              expect(MyGlobals.levelRowCountAfterAdditionDeletion).toEqual(MyGlobals.levelRowCountBeforeAdditionDeletion + 1);
            });
          }
        });
      }
    });
  }

};