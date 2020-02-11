import { element, by, browser } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');

export class WBSItemsPage {
  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
  settingsPanel = element(by.id("panel"));
  statusText = element(by.id("online-text"));
  tableSharingToggle = element(by.className("toggleOnlineSwitch"));
  addLevelButton = element(by.id("add-level"));
  addLevelButtonText = element(by.css("button[id='wbs-level-addButton'] span:nth-child(2)"));
  addChildLevelButton = element(by.id("wbs-child-level-add"));
  levelsApplied = element(by.className("hierarchy-levels-label"));
  codeColumnHeader = element(by.id("code"));
  descriptionColumnHeader = element(by.id("description"));
  levelRows = element.all(by.className("wbs-row row align-items-center pl-2 pr-2"));
  codeField = element(by.id("wbs-codeBar"));
  codeInput = element(by.id("wbs-code"));
  codeError = element(by.id("wbs-codeError"));
  descField = element(by.id("wbs-descBar"));
  descError = element(by.id("wbs-descError"));
  expandCollapseIcon = element.all(by.id("ExpandCollapseIcon"));
  addChildLevelbutton = element.all(by.id("wbs-child-level-add"));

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
    return await this.addLevelButton.isEnabled().then(() => {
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
    return await this.addLevelButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getAddLevelButtonText(): Promise<string> {
    return await this.addLevelButtonText.getText();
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
    return await this.descError.getText();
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
    }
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

  public async enterCode(code: string): Promise<void> {
    await this.codeInput.sendKeys(code);
  };

  public async editCode(newCode: string): Promise<void> {
    await this.codeInput.clear();
    await this.codeInput.sendKeys(newCode);
  };

  public async getCode(): Promise<string> {
    return await this.codeInput.getAttribute('title');
  };

  public async getCodeLength(): Promise<number> {
    let result = await this.getCode();
    return await result.length;
  };

  public async clickGearIcon(): Promise<void> {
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

  public async clickTableSharingToggle(): Promise<void> {
    await this.tableSharingToggle.click();
    await browser.sleep(2000);
  };

};