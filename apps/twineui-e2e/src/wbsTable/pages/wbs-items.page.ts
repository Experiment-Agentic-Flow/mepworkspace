import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');

export class WBSItemsPage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
  addLevel1Btn = element(by.id("wbs-level-addButton"));
  addLevel1ButtonText = element(by.css("button[id='wbs-level-addButton'] span:nth-child(2)"));
  levelsApplied = element(by.className("hierarchy-levels-label"));
  codeColumnHeader = element(by.id("code"));
  descriptionColumnHeader = element(by.id("description"));
  levelNames = element.all(by.className("col-auto wbs-text-medium text-truncate"));
  codeField = element(by.css("div[id='wbs-code'] text-input div[id*='Bar']"));
  inputCode = element.all(by.css("div[id='wbs-code'] text-input div input"));
  descField = element(by.css("div[id='wbs-description'] text-input div[id*='Bar']"));
  inputDescription = element.all(by.css("div[id='wbs-description'] text-input div input"));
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
    let result = await this.codeField.getCssValue("border-bottom-color");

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
    let result = await this.descField.getCssValue("border-bottom-color");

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

  public async isRedBorderBottomDisplayedForCodeField(): Promise<boolean> {
    let result = await this.codeField.getCssValue("border-bottom-color");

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

  public async enterCode(code: string) {
    await this.inputCode.sendKeys(code);
  };

  public async editCode(newCode: string) {
    await this.inputCode.clear();
    await this.enterCode(newCode);
    await this.getCode();
  };

  public async getCode(): Promise<string> {
    return await this.inputCode.getAttribute('title');
  };

  public async getCodeLength(): Promise<number> {
    let result = await this.getCode();
    return await result.toString().length;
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

};