import { element, by, browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { WBSGlobals } from "../../globals/wbs-global";
import { MyGlobals } from "apps/twineui-e2e/globals";


const jsonCommon = require('../../common/testData/data.json');

export class WBSItemsPage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
  gearPanel = element(by.css("div[class='side-panel-show']"));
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
  expandCollapseIcon = element.all(by.className("col-auto text-center div-circle div-circle-disable"));
  fontIconChevron = element.all(by.css("div[id='ExpandCollapseIcon'] i"));
  descriptionError = element(by.className("speech-bubble speech-bubble-overlay"));
  codeError = element(by.className("speech-bubble speech-bubble-overlay"));
  moreButton = element.all(by.id("Wbs-more-menuButton"));
  moreMenu = element.all(by.id("Wbs-more-menuList"));
  moreMenuItems = element.all(by.id("bsdropdown-noroute-item-Delete"));
  modal = element.all(by.id("dialog-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913d"));
  confirmDeleteModalHeader = element.all(by.id("title-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913d"));
  confirmDeleteModalDescription = element.all(by.css("[id='paragraphs-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913d'] div"));
  typedeleteLabel = element.all(by.id("label-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913d"));
  deleteTextInputField = element.all(by.id("logic-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913d"));
  cancelButton = element.all(by.id("cancel-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913dButton"));
  deleteButton = element.all(by.css("ok-wbsItemsDeleteConfirmModal5e9f1562-8fc7-4491-8627-c6d0a4c5913dButton"));
  statusText = element(by.id("online-text"));
  tableSharingToggle = element(by.className("toggleOnlineSwitch"));
  snackBar = element(by.id("snackbar"));

  public async getBreadcrumbText(): Promise<string> {
    return await this.breadcrumb.getText();
  };

  public async isGearIconDisplayed(): Promise<boolean> {
    return await this.gearIcon.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isGearPanelDisplayed(): Promise<boolean> {
    return await this.gearPanel.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isAddLevelButtonDisabled(): Promise<boolean> {
    return await this.addLevel1Btn.isEnabled().then(() => {
      return true;
    }, () => {
      return false;
    });
  }

  public async isAddChildLevelButtonDisabled(): Promise<boolean> {
    return await this.addChildLevelButton.isEnabled().then(() => {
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
    return await this.descriptionError.getText();
  };

  public async getCodeErrorString(): Promise<string> {
    return await this.codeError.getText();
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


  public async isBlueBorderBottomDisplayedForCodeField(): Promise<boolean> {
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

  public async isBlueBorderBottomDisplayedForDescriptionField(): Promise<boolean> {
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

  public async isRedBorderBottomDisplayedForDescriptionField(): Promise<boolean> {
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

  public async isWhiteBorderBottomDisplayedForDescriptionField(): Promise<boolean> {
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

  public async isRedBorderBottomDisplayedForCodeField(): Promise<boolean> {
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

  public async isWhiteBorderBottomDisplayedForCodeField(): Promise<boolean> {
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

  // public async isWhiteBorderBottomDisplayedForDescriptionField(): Promise<boolean> {
  //   let result = await this.descriptionTextInputbar.getCssValue("border-bottom-color");

  //   if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
  //     return true;
  //   }

  //   else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
  //     return true;
  //   }

  //   else {
  //     return false;
  //   }
  // };

  public async clearCode(index: number) {
    await browser.sleep(1000);
    let result = await this.snackBar.isDisplayed();
    if (result === true) {
      await browser.sleep(5000);
    }
    await this.codeField.get(index).click();
    for (let i = 101; i > 0; i--) {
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

    for (let i = 101; i > 0; i--) {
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
    await console.log(WBSGlobals.wbsItemCode);
    await console.log(WBSGlobals.wbsDescription);
  };

  public async addMultipleChildrenUnderAParentLevel(setsToBeDefined: number, noOfLevelsToBeAddedUnderEachParent: number, code: string = generateUniqueName(4), description: string = generateUniqueName(4)) {
    await this.enterCode(generateUniqueName(4));
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
    await this.getCode();
    await this.getDescription();
    await browser.sleep(3000);
    for (let i = 0; i < setsToBeDefined; i++) {
      for (let j = 0; j < noOfLevelsToBeAddedUnderEachParent - 1 ; j++) {
        this.addChildLevelButton.get(i + j).click();
        await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        await browser.sleep(3000);
      }
      if (i < setsToBeDefined - 1) {
        this.addLevel1Btn.click();
        await browser.driver.switchTo().activeElement().sendKeys(generateUniqueName(4), protractor.Key.TAB, generateUniqueName(4), protractor.Key.TAB);
        await browser.sleep(3000);
      }
    };
  };

  // public async enterCodeAndDescription(newCode: string, newDescription: string) {
  //   await this.enterCode(newCode);
  //   await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  //   await this.enterDescription(newDescription);
  //   await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.TAB);
  // };

  public async clickAddLevel1Button() {
    await this.addLevel1Btn.click();
  };

  public async clickLevelN (indexNumber: number) {
    await this.addChildLevelButton.get(indexNumber).click();
  }

  //Method to edit an item code or description
  //   public async enterOrEditAnItemCodeOrDescription(textInputField, inputText) {
  //     await textInputField.click();
  //     await textInputField.clear();
  //     await textInputField.sendKeys(inputText, protractor.Key.TAB, protractor.Key.TAB)
  //     await browser.sleep(2000);
  //     textInputField.getAttribute('id').then((value) => {
  //       if (value === 'wbs-code') {
  //         textInputField.getAttribute('title').then((retrievedText) => {
  //           MyGlobals.wbsItemCode = retrievedText;
  //           return MyGlobals.wbsItemCode;
  //         });
  //       } else {
  //         textInputField.getAttribute('title').then((retrievedText) => {
  //           MyGlobals.wbsItemDescription = retrievedText;
  //           return MyGlobals.wbsItemDescription;
  //         });
  //       }
  //     });
  //   });
  // };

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


};