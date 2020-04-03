import { element, by, browser, protractor, promise } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { MyGlobals } from "apps/twineui-e2e/globals";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";


const jsonCommon = require('../../common/testData/data.json');
const jsonWBSItemsData = require('../testData/data.json');

export class WBSItemsPage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
  gearPanel = element(by.css("div[class='side-panel-show']"));
  gearPanelWBSNameInput = element(by.id("name"));
  gearPanelWBSNameBar = element(by.id("nameBar"));
  wbsLevelNameTextInput = element.all(by.css("input[id*='wbsType']"));
  wbsLevelInputBar = element.all(by.css("div[id*='wbsType']"));
  // wbsLevelField = element.all(by.id("wbsTypeLevel"));
  //  element.all(by.className("text-input text-input-value placeholder-text ng-untouched ng-pristine ng-valid"));
  // wbsLevelInput = element(by.className("text-input text-input-value placeholder-text ng-pristine ng-valid ng-touched"));
  // wbsLevelInputBar = element.all(by.className("text-input-div text-input-div-flat-border"));
  addLevel1Btn = element(by.id("wbs-level-addButton"));
  addLevel1ButtonText = element(by.css("button[id='wbs-level-addButton'] span:nth-child(2)"));
  levelsApplied = element(by.className("hierarchy-levels-label"));
  codeColumnHeader = element(by.id("code"));
  descriptionColumnHeader = element(by.id("description"));
  levelNames = element.all(by.className("col-auto wbs-text-medium text-truncate"));
  codeField = element.all(by.css("div[class='col-4 pl-2 text-left'][id='wbs-code']"));
  codeTextInputbar = element(by.css("div[id='wbs-code'] text-input div[id*='Bar']"));
  codeTextInput = element(by.css("div[id='wbs-code'] text-input div input"));
  descriptionField = element.all(by.css("div[class='col-6 pl-2 text-left'][id='wbs-description']"));
  descriptionTextInputbar = element(by.css("div[id='wbs-description'] text-input div[id*='Bar']"));
  descriptionTextInput = element(by.css("div[id='wbs-description'] text-input div input"));
  addChildLevelButton = element.all(by.id("wbs-child-level-add"));
  addChildLevelButtonText = element.all(by.css("div[id='wbs-child-level-add'] div:nth-child(2) span"));
  levelRows = element.all(by.className("wbs-row row align-items-center pl-2 pr-2"));
  expandCollapseIcon = element.all(by.id("wbs-expand-collapse-icon"));
  fontIconChevron = element.all(by.id("wbs-expand-collapse"));
  codeDescriptionError = element(by.className("speech-bubble speech-bubble-overlay"));
  levelError = element.all(by.className("speech-bubble speech-bubble-overlay"));
  wbsLevelNameInfoIcon = element.all(by.css("div[id*='wbsType'] div i"));
  gearPanelWBSNameError = element(by.className("bubble-error"));
  moreButton = element.all(by.id("Wbs-more-menuButton"));
  moreMenu = element.all(by.id("Wbs-more-menuList"));
  moreMenuItems = element.all(by.id("bsdropdown-noroute-item-Delete"));
  modal = element.all(by.id("dialog-wbsItemsDeleteConfirmModal2c60b2e4-7401-4ab0-9255-8ffc962b72fb"));
  confirmDeleteModalHeader = element.all(by.css("div[id*='title-wbsItemsDeleteConfirmModal']"));
  confirmDeleteModalDescription = element.all(by.css("[id*='paragraphs-wbsItemsDeleteConfirmModal'] div"));
  typedeleteLabel = element.all(by.css("div[id*=label-wbsItemsDeleteConfirmModal"));
  deleteTextInputBar = element.all(by.css("div[id*='name-text-wbsItemsDeleteConfirmModal']"));
  deleteTextInputField = element(by.css("div[id*='logic-wbsItemsDeleteConfirmModal']"));
  cancelButton = element.all(by.css("[id*='cancel-wbsItemsDeleteConfirmModal']"));
  deleteButton = element.all(by.css("[id*='ok-wbsItemsDeleteConfirmModal']"));
  statusText = element(by.id("online-text"));
  tableSharingToggle = element(by.className("custom-control custom-switch align-self-end"));
  snackBar = element(by.id("snackbar"));
  snackBarText = element(by.id("snackbar-text"));

  public async getBreadcrumbText(): Promise<string> {
    return await this.breadcrumb.getText();
  };

  public async isGearIconDisplayed(): Promise<boolean> {
    return await this.gearIcon.isDisplayed();
  };

  public async isGearPanelDisplayed(): Promise<boolean> {
    return await this.gearPanel.isDisplayed();
  };

  public async isAddLevelButtonEnabled(): Promise<boolean> {
    return await this.addLevel1Btn.isEnabled();
  }

  public async isAddChildLevelButtonEnabled(indexNumber: number): Promise<boolean> {
    return await this.addChildLevelButton.get(indexNumber).isEnabled();
  }

  public async isAddLevelButtonDisplayed(): Promise<boolean> {
    return await this.addLevel1Btn.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getAddLevelButtonText(): Promise<string> {
    return await this.addLevel1ButtonText.getText();
  };

  public async getCodeColumnHeaderText(): Promise<string> {
    return await this.codeColumnHeader.getText();
  };

  public async getDescriptionColumnHeaderText(): Promise<string> {
    return await this.descriptionColumnHeader.getText();
  };

  public async getLevelRowBackgroundColor(rowIndex: number): Promise<string> {
    return await this.levelRows.get(rowIndex).getCssValue("background-color");
  };

  public async getDescriptionErrorString(): Promise<string> {
    return await this.codeDescriptionError.getText();
  };

  public async getCodeErrorString(): Promise<string> {
    return await this.codeDescriptionError.getText();
  };

  public async getWBSTableNameFromTheBreadcrumb(): Promise<string> {
    await browserWaitUntilVisibilityOf(this.bcrumbWBSTableName, WBSItemsPage.timeout);
    return await this.bcrumbWBSTableName.getText();
  };

  public async getHierarchyLevelsApplied(): Promise<number> {
    let retrievedString = await this.levelsApplied.getText();
    let splittedString = await retrievedString.split(": ");
    return await Number.parseInt(splittedString[1]);
  }

  public async isExpandCollapseIconDisplayed(indexNumber: number): Promise<boolean> {
    return await this.expandCollapseIcon.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  }


  public async IsCodeFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.codeTextInputbar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async IsDescriptionFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.descriptionTextInputbar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async IsDescriptionFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.descriptionTextInputbar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async IsDescriptionFieldBorderBottomWhite(): Promise<boolean> {
    let result = await this.descriptionTextInputbar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async IsCodeFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.codeTextInputbar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async IsCodeFieldBorderBottomWhite(): Promise<boolean> {
    let result = await this.codeTextInputbar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clearCode(index: number) {
    await browser.sleep(1000);
    const result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.codeField.get(index).click();
    await this.getCode();
    for (let i = WBSGlobals.wbsItemCode.length; i > 0; i--) {
      await this.codeTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.codeTextInput.sendKeys(protractor.Key.DELETE);
    };
  };

  public async enterCode(code: string = generateUniqueName(4)) {
    await this.codeTextInput.sendKeys(code);
    await this.getCode();
  };

  public async editCode(newCode: string, index: number) {
    await this.clearCode(index);
    await this.enterCode(newCode);
    await this.getCode();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async getCode(): Promise<string> {
    return WBSGlobals.wbsItemCode = await this.codeTextInput.getAttribute('title');
  };


  public async getCodeLength(): Promise<number> {
    let result = await this.getCode();
    return await result.toString().length;
  };

  public async clearDescription(index: number) {
    await browser.sleep(1000);
    let result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.descriptionField.get(index).click();
    await this.getDescription();
    for (let i = WBSGlobals.wbsDescription.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    };
  };

  public async enterDescription(Description: string) {
    await this.descriptionTextInput.sendKeys(Description);
    await this.getDescription();
  };

  public async editDescription(newDescription: string, index: number) {
    await this.clearDescription(index);
    await this.enterDescription(newDescription);
    await this.getDescription();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async getDescription(): Promise<string> {
    return WBSGlobals.wbsDescription = await this.descriptionTextInput.getAttribute('title');
  };

  public async getDescriptionLength(): Promise<number> {
    let result = await this.getDescription();
    return await result.toString().length;
  };

  public async clickCode(index: number) {
    await this.codeField.get(index).click();
  };

  public async clickDescription() {
    await this.descriptionField.click();
  };

  public async clickGearIcon() {
    await this.gearIcon.click();
  };

  public async clearWBSNameGearPanel() {
    await this.gearPanelWBSNameInput.click();
    for (let i = 36; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    };
  };

  public async isWBSNameFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.gearPanelWBSNameBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isWBSNameFieldBorderBottomWhite(): Promise<boolean> {
    let result = await this.gearPanelWBSNameBar.getCssValue("border-bottom-color");
    await console.log("VAlue:"+ result);

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom1) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSNameFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.gearPanelWBSNameBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getWBSNamelErrorStringGearPane(): Promise<string> {
    return await this.levelError.get(0).getText();
  };

  public async getWBSNameGearPanel(): Promise<string> {
    return await this.gearPanelWBSNameInput.getAttribute("title");
  };

  public async enterNewWBSNameGearPanel(newName: string = generateUniqueName(4)) {
    await this.clearWBSNameGearPanel();
    await browser.driver.switchTo().activeElement().sendKeys(newName);
  };

  public async editWBSNameGearPanel(newName: string = generateUniqueName(4)) {
    await this.enterNewWBSNameGearPanel(newName);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
    await this.getWBSNameGearPanel();
  };



  public async isWBSTableShared(): Promise<boolean> {
    let result = await this.statusText.getText();

    if (result === jsonCommon.wbsStatus.online) {
      return true;
    }

    else {
      try {
        if (result === jsonCommon.wbsStatus.offline) {
          return false;
        }
      } catch (error) {

      }
    }
  };

  public async clickTableSharingToggle() {
    await this.tableSharingToggle.click();
    await browser.sleep(2000);
  };

  public async clickWBSItemCode(indexNumber: number) {
    await this.codeField.get(indexNumber).click();
  };

  public async getItemCodeAndDescriptionOfAWBSItem(indexNumber: number) {
    await this.clickWBSItemCode(indexNumber);
    await this.getCode();
    await this.getDescription();
  };

  public async addMultipleChildrenUnderAParentLevel(setsToBeDefined: number, noOfLevelsToBeAddedUnderEachParent: number, code: string = generateUniqueName(4), description: string = generateUniqueName(4)) {
    await this.enterCode(generateUniqueName(4));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
    await this.getCode();
    await this.getDescription();
    await browser.sleep(3000);
    for (let i = 0; i < setsToBeDefined; i++) {
      for (let j = 0; j < noOfLevelsToBeAddedUnderEachParent - 1; j++) {
        this.addChildLevelButton.get(i + j).click();
        await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
        await browser.sleep(3000);
        
      }
      if (i < setsToBeDefined - 1) {
        this.addLevel1Btn.click();
        await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
        await browser.sleep(3000);
      }
    };
  };

  public async clickAddLevel1Button() {
    await this.addLevel1Btn.click();
  };

  public async clickLevelN(indexNumber: number) {
    await this.addChildLevelButton.get(indexNumber).click();
  }

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOneNameForCode(): Promise<boolean> {
    await this.getCode();
    if (WBSGlobals.wbsItemCode.length === 31) {
      return true;
    }

    else {
      return false;
    }
  };

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOneNameForDescription(): Promise<boolean> {
    await this.getDescription();
    if (WBSGlobals.wbsDescription.length === 201) {
      return true;
    }

    else {
      return false;
    }
  };

  public async clickWBSMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
  };

  public async clickCLMoreDeleteOption(indexNumber: number) {
    await this.moreMenuItems.get(indexNumber).click();
  };

  public async getMoreMenuOptions(indexNumber: number): Promise<string> {
    await this.clickWBSMoreButton(indexNumber);
    return await this.moreMenuItems.get(indexNumber).getText();
  };

  public async isDeleteWBSHierarchyConfModalDisplayed(): Promise<boolean> {
    return await this.modal.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getConfirmDeleteWBSHierarchyModalTitle(): Promise<string> {
    return await this.confirmDeleteModalHeader.get(0).getText();
  };

  public async getConfirmDeleteWBSHierarchyDialogDescription(): Promise<string> {
    return await this.confirmDeleteModalDescription.get(0).getText();
  };

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.typedeleteLabel.get(0).getText();
  };

  public async isTypeDeleteTextInputBorderBottomBlue(): Promise<boolean> {
    let result = await this.deleteTextInputBar.get(0).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isDeleteButtonOnTheConfirmDeleteWBSHierarchyModalEnabled(): Promise<boolean> {
    return await this.deleteButton.get(0).isEnabled();
  };

  public async clickModalCancelButton() {

    try {

      let result = await this.cancelButton.get(0).isDisplayed();

      if (result === true) {
        await this.cancelButton.get(0).click();
      }

    } catch (error) {

    }
  };

  public async clickExpandCollapseIcon(indexNumber: number) {
    await this.fontIconChevron.get(indexNumber).click();
  };

  public async isWBSItemRowExpanded(indexNumber): Promise<boolean> {
    const result = await this.expandCollapseIcon.get(indexNumber).getAttribute("class");

    if (result === "ticons ticons-chevron_down") {
      return true;
    }

    else {
      return false;
    }
  }

  public async clickModalDeleteButton() {
    await this.deleteButton.get(0).click();
    await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.delete);
    await browser.sleep(7000);
  };

  public async deleteWBSByPressingEnterKeyAfterTypingInDeleteText() {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.delete);
    await browser.sleep(5000);
  };

  public async getTypeDeleteTextInputFieldValue(): Promise<string> {
    return await this.deleteTextInputField.get(0).getAttribute("title");
  };

  async retrieveCount(): Promise<number> {
    return await this.levelRows.count();
  }

  public async getExistingWBSLevelNamesListInGearPanel(): Promise<any> {
    WBSGlobals.wbsLevelNames = await new Array();
    await this.wbsLevelNameTextInput.each(async (wbsLevelName) => {
      await wbsLevelName.getAttribute('title').then(async (wbsLevelName) => {
        await WBSGlobals.wbsLevelNames.push(wbsLevelName);
      });
    });
    return await WBSGlobals.wbsLevelNames;
  };

  public async clearWBSLevelNameTextInputFieldGearPanel(indexNumber: number) {
    await this.wbsLevelNameTextInput.get(indexNumber).click();

    for (let i = 36; i > 0; i--) {
      await this.wbsLevelNameTextInput.get(indexNumber).sendKeys(protractor.Key.BACK_SPACE);
      await this.wbsLevelNameTextInput.get(indexNumber).sendKeys(protractor.Key.DELETE);
    }
  };

  public async enterWBSLevelNameValueGearPanel(indexNumber: number, value: string) {
    await this.clearWBSLevelNameTextInputFieldGearPanel(indexNumber);
    await browser.driver.switchTo().activeElement().sendKeys(value);
  };

  public async editAWBSLevelNameTextInputFieldGearPanel(indexNumber: number, value: string) {
    await this.enterWBSLevelNameValueGearPanel(indexNumber, value);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async getWBSLevelNameGearPanel(indexNumber: number): Promise<string> {
    return await this.wbsLevelNameTextInput.get(indexNumber).getAttribute("title");
  };

  public async getWBSTableLevelNameValue(indexNumber: number): Promise<string> {
    return await this.levelNames.get(indexNumber).getAttribute("title");
  };

  public async isWBSLevelNameTextInputFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    let result = await this.wbsLevelInputBar.get(indexNumber).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSLevelNameTextInputFieldBorderBottomWhite(indexNumber: number): Promise<boolean> {
    let result = await this.wbsLevelInputBar.get(indexNumber).getCssValue("border-bottom-color");
    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async isWBSLevelNameTextInputFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    let result = await this.wbsLevelInputBar.get(indexNumber).getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    }
  };

  public async getWBSLevelNameErrorString(indexNumber: number): Promise<string> {
    return await this.levelError.get(indexNumber).getText();
  };

  public async getWBSLevelNameDuplicateErrorsCount(): Promise<number> {
    return await this.wbsLevelNameInfoIcon.count();
  };

};