import { element, by, browser, protractor, promise } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { MyGlobals } from "apps/twineui-e2e/globals";
import { waitForTextToBePresentInElement } from "../../common/utils/browser-wait-helper.util";
import { WBSService } from "../util/wbs-service-helper.util";
import { async, noConflict } from "q";

const wbsService = new WBSService();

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
  wbsCode = element(by.id("wbs-code"));
  wbsDescription = element(by.css(""))
  canNotDeleteModal = element.all(by.css("div[class='modal-content flex-column'][id*='dialog-wbsItemsCantDeleteModal']"));
  cantDeleteWBSModalTitle = element.all(by.css("div[class='modal-title flex-column'][id*='title-wbsItemsCantDeleteModal']"));
  cantDeleteWBSModalDescription = element.all(by.css("div[class='flex-column modal-line'][id*='paragraphs-wbsItemsCantDeleteModal'] div"));
  cantDeleteWBSModalOkButton = element.all(by.css("div[class='modal-footer flex-row d-flex align-self-end'][id*='buttons-wbsItemsCantDeleteModal']"));
  // wbsCantDeleteModalTitle = element.all(by.css("id*['title-wbsItemsCantDeleteModal']"));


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
    const result = await this.addChildLevelButton.get(indexNumber).getAttribute('disabled');
    if (result === "false") {
      return true;
    }
    else {
      return false;
    }
  }

  public async isAddChildLevelButtonDisplayed(indexNumber: number): Promise<boolean> {
    return await this.addChildLevelButton.get(indexNumber).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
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

  public async getWBSItemCodeColumnHeaderText(): Promise<string> {
    return await this.codeColumnHeader.getText();
  };

  public async getWBSItemDescriptionColumnHeaderText(): Promise<string> {
    return await this.descriptionColumnHeader.getText();
  };

  public async getLevelRowBackgroundColor(rowIndex: number): Promise<string> {
    return await this.levelRows.get(rowIndex).getCssValue("background-color");
  };

  public async getWBSItemDescriptionErrorString(): Promise<string> {
    return await this.codeDescriptionError.getText();
  };

  public async getWBSItemCodeErrorString(): Promise<string> {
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

  public async clearWBSItemCode(index: number) {
    await browser.sleep(1000);
    const result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.codeField.get(index).click();
    await this.getWBSItemCode();
    for (let i = WBSGlobals.wbsItemCode.length; i > 0; i--) {
      await this.codeTextInput.sendKeys(protractor.Key.BACK_SPACE);
      await this.codeTextInput.sendKeys(protractor.Key.DELETE);
    };
  };

  public async enterWBSItemCode(code: string = generateUniqueName(4)) {
    await this.codeTextInput.sendKeys(code);
    await this.getWBSItemCode();
  };

  public async editWBSItemCode(newCode: string, index: number) {
    await this.clearWBSItemCode(index);
    await this.enterWBSItemCode(newCode);
    await this.getWBSItemCode();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async getWBSItemCode(): Promise<string> {
    return WBSGlobals.wbsItemCode = await this.codeTextInput.getAttribute('title');
  };


  public async getWBSItemCodeLength(): Promise<number> {
    let result = await this.getWBSItemCode();
    return await result.toString().length;
  };

  public async clearWBSItemDescription(index: number) {
    await browser.sleep(1000);
    let result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.descriptionField.get(index).click();
    await this.getWBSItemDescription();
    for (let i = WBSGlobals.wbsDescription.length; i > 0; i--) {
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.DELETE);
    };
  };

  public async enterWBSItemDescription(Description: string) {
    await this.descriptionTextInput.sendKeys(Description);
    await this.getWBSItemDescription();
  };

  public async editWBSItemDescription(newDescription: string, index: number) {
    await this.clearWBSItemDescription(index);
    await this.enterWBSItemDescription(newDescription);
    await this.getWBSItemDescription();
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  };

  public async getWBSItemDescription(): Promise<string> {
    return WBSGlobals.wbsDescription = await this.descriptionTextInput.getAttribute('title');
  };

  public async getWBSItemDescriptionLength(): Promise<number> {
    let result = await this.getWBSItemDescription();
    return await result.toString().length;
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

  public async isWBSNameFieldBorderBottomBlueGearPanel(): Promise<boolean> {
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

  public async isWBSNameFieldBorderBottomWhiteGearPanel(): Promise<boolean> {
    let result = await this.gearPanelWBSNameBar.getCssValue("border-bottom-color");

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

  public async isWBSNameFieldBorderBottomRedGearPanel(): Promise<boolean> {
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

  public async getWBSNameErrorStringGearPanel(): Promise<string> {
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
    await this.getWBSItemCode();
    await this.getWBSItemDescription();
  };

  public async addMultipleChildrenUnderAParentLevel(setsToBeDefined: number, noOfLevelsToBeAddedUnderEachParent: number, code: string = generateUniqueName(4), description: string = generateUniqueName(4)) {
    await this.enterWBSItemCode(generateUniqueName(4));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
    await this.getWBSItemCode();
    await this.getWBSItemDescription();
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

  public async addMultipleChildrenUnderEachParentLevel(setsToBeDefined: number, noOfHierarchyLevels: number, noOfChildsToBeAddedUnderAParent: number) {
    await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
    await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
    await browser.sleep(4000);

    for (let i = 0; i < setsToBeDefined; i++) {

      for (let j = 0; j < noOfHierarchyLevels - 1; j++) {

        for (let k = 0; k < noOfChildsToBeAddedUnderAParent; k++) {

          await this.addChildLevelButton.get(i + j).click();

          if (k === 2) {
            await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4, "numeric"), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
          }

          else if (k > 2) {
            await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
          }

          else {
            await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
          }

          await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
          await browser.sleep(4000);
        }
      }

      if (i < setsToBeDefined - 1) {

        await this.addLevel1Btn.click();

        if (i === 1) {
          await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4, "numeric"), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        }

        else if (i > 1) {
          await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        }

        else {
          await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        }

        await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.newWBS);
        await browser.sleep(4000);
      }
    };
  };

  public async getChildWorkBreakDownsUnderAParent(wbsHeaderName: string, parentWBSTypeIndex: number, parentWorkBreakdownIndex: number): Promise<string[]> {
    await wbsService.getWBSHierarchy(wbsHeaderName);

    const parentWorkBreakDownId: string = await WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex].wbses[parentWorkBreakdownIndex].id;
    const arr1 = await [];
    const arr2 = await [];

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex + 1].wbses.length; i++) {
      if (WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex + 1].wbses[i].parentWorkBreakDownId === parentWorkBreakDownId) {
        await arr1.push(WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex + 1].wbses[i].code);
        await arr2.push(WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex + 1].wbses[i].name);
      }
    };

    for (let i = 0; i < arr1.length; i++) {
      await WBSGlobals.childWorkBreakdowns.push([arr1[i], arr2[i]]);
    };
    return await WBSGlobals.childWorkBreakdowns;
  };

  public async getParentWorkBreakDownsUnderAWBSHeader(wbsHeaderName: string, parentWBSTypeIndex: number): Promise<string[]> {
    await wbsService.getWBSHierarchy(wbsHeaderName);

    WBSGlobals.parentWorkBreakdowns = await [];
    const arr1 = await [];
    const arr2 = await [];

    for (let i = 0; i < WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex].wbses.length; i++) {
      await arr1.push(WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex].wbses[i].code);
      await arr2.push(WBSGlobals.wbsTypesHierarchy[parentWBSTypeIndex].wbses[i].name);
    };
    for (let i = 0; i < arr1.length; i++) {
      await WBSGlobals.parentWorkBreakdowns.push([arr1[i], arr2[i]]);
    };
    return await WBSGlobals.parentWorkBreakdowns;
  };

  public async sortWBS(workBreakdownsList: string[]): Promise<string[]> {
    const arr = await workBreakdownsList.slice(0);
    WBSGlobals.sortedWorkBreakdownsList = await arr.sort(function (a: any, b: any) {
      if (a[0] < b[0]) return -1;
      if (a[0] > b[0]) return 1;
      if (a[1] > b[1]) return 1;
      if (a[1] < b[1]) return -1;
      return 0;
    });
    return await WBSGlobals.sortedWorkBreakdownsList;
  };

  public async getParentWorkBreakdownsFromTheUI(): Promise<string[]> {
    const arr1 = await [];
    const arr2 = await [];

    await this.codeField.each(async (code) => {
      const text = await code.getText();
      await arr1.push(text);
    });

    await this.descriptionField.each(async (desc) => {
      const text = await desc.getText();
      await arr2.push(text);
    });

    for (let i = 0; i < arr1.length; i++) {
      await WBSGlobals.parentWorkBreakdownsFromTheUI.push([arr1[i], arr2[i]]);
    };
    return await WBSGlobals.parentWorkBreakdownsFromTheUI;

  };

  public async getChildrenWorkBreakdownsUnderAParentFromTheUI(noOfChildsUnderAParent: number): Promise<string[]> {
    let index: number;

    for (let i = 0; i < WBSGlobals.parentWorkBreakdownsFromTheUI.length; i++) {
      if (WBSGlobals.parentWorkBreakdownsFromTheUI[i].toString() === WBSGlobals.parentWorkBreakdowns[0].toString()) {
        index = await i;
      };
    };

    await this.clickWBSHierarchyExpandCollapseIcon(index);

    const arr1 = await [];
    const arr2 = await [];

    for (let i = index + 1; i < index + (noOfChildsUnderAParent + 1); i++) {
      const text1 = await this.codeField.get(i).getText();
      const text2 = await this.descriptionField.get(i).getText();
      await arr1.push(text1);
      await arr2.push(text2);
    };

    for (let i = 0; i < arr1.length; i++) {
      await WBSGlobals.childrenWorkBreakdownsFromTheUI.push([arr1[i], arr2[i]]);
    };
    return await WBSGlobals.childrenWorkBreakdownsFromTheUI;
  };

  public async clickAddLevel1Button() {
    await this.addLevel1Btn.click();
  };

  public async clickLevelN(indexNumber: number) {
    await this.addChildLevelButton.get(indexNumber).click();
  }

  public async clickWBSHierarchyMoreButton(indexNumber: number) {
    await this.moreButton.get(indexNumber).click();
  };

  public async clickWBSHierarchyMoreDeleteOption(indexNumber: number) {
    const result = await this.moreMenu.get(indexNumber).isDisplayed();
    await console.log(result);
    if (result === false) {
      await this.clickWBSHierarchyMoreButton(indexNumber);
    }
    await this.moreMenuItems.get(indexNumber).click();
    await browser.sleep(2000);
  };

  public async getWBSHierarchyMoreMenuOptions(indexNumber: number): Promise<string> {
    await this.clickWBSHierarchyMoreButton(indexNumber);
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

  public async clickWBSHierarchyDeleteConfModalCancelButton() {

    try {

      let result = await this.cancelButton.get(0).isDisplayed();

      if (result === true) {
        await this.cancelButton.get(0).click();
      }

    } catch (error) {

    }
  };

  public async clickWBSHierarchyExpandCollapseIcon(indexNumber: number) {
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

  public async clickWBSHierarchyDeleteConfModalDeleteButton() {
    await this.deleteButton.get(0).click();
    await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.delete);
    await browser.sleep(7000);
  };

  public async deleteWBSHierarchyByPressingEnterKeyAfterTypingInDeleteText() {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await waitForTextToBePresentInElement(this.snackBarText, jsonWBSItemsData.snackbarText.delete);
    await browser.sleep(5000);
  };

  public async getWBSHierarchyDeleteConfModalTypeDeleteTextInputFieldValue(): Promise<string> {
    return await this.deleteTextInputField.get(0).getAttribute("title");
  };

  public async retrieveCount(): Promise<number> {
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

  public async getWBSLevelNameValueFromWBSTable(indexNumber: number): Promise<string> {
    return await this.levelNames.get(indexNumber).getAttribute("title");
  };

  public async isWBSLevelNameTextInputFieldBorderBottomBlueGearPanel(indexNumber: number): Promise<boolean> {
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

  public async isWBSLevelNameTextInputFieldBorderBottomRedGearPanel(indexNumber: number): Promise<boolean> {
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

  public async getWBSLevelNameErrorStringGearPanel(indexNumber: number): Promise<string> {
    return await this.levelError.get(indexNumber).getText();
  };

  public async getWBSLevelNameDuplicateErrorsCountGearPanel(): Promise<number> {
    return await this.wbsLevelNameInfoIcon.count();
  };

  public async getCantDeleteWBSModalTitle(): Promise<string> {
    await browser.sleep(1000);
    return await this.cantDeleteWBSModalTitle.first().getText();
  };

  public async getCantDeleteWBSModalDescription(): Promise<string> {
    return await this.cantDeleteWBSModalDescription.get(0).getText();
  };

  public async isCannotDeleteWBSHierarchyModalDisplayed(): Promise<boolean> {
    return await this.canNotDeleteModal.get(0).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clickOkButtonOnTheCantDeleteWBSHierarchyModal() {
    try {

      let result = await this.cantDeleteWBSModalOkButton.get(0).isDisplayed();

      if (result === true) {
        await this.cantDeleteWBSModalOkButton.get(0).click();
      }

    } catch (error) {

    }

  };

};