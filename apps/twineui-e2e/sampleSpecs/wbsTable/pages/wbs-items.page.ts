import { element, by } from "protractor";
import { waitForElementNotToBeClickable } from "../../common/utils/browser-wait-helper.util";

const jsonCommon = require('../../common/testData/data.json');

export class WBSItemsPage {

  static timeout = 30000;

  breadcrumb = element(by.id("bcrumb0"));
  bcrumbWBSTableName = element(by.id("bcrumb1"));
  gearIcon = element(by.id("wbs-settingsButton"));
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

    let result = await this.breadcrumb.getText();

    return result;

  };

  public async isGearIconDisplayed(): Promise<boolean> {

    let result = await this.gearIcon.isDisplayed();

    return result;

  };

  public async isAddLevelButtonDisabled(): Promise<boolean> {

    let result = await this.addLevelButton.isEnabled();

    return result;

  }

  public async isAddChildLevelButtonDisabled(): Promise<boolean> {

    let result = await this.addChildLevelButton.isEnabled();

    return result;

  }

  public async isAddLevelButtonDisplayed(): Promise<boolean> {

    let result = await this.addLevelButton.isDisplayed();

    return result;

  };

  public async getAddLevelButtonText(): Promise<string> {

    let result = await this.addLevelButtonText.getText();

    return result;

  };

  public async getCodeColumnHeaderText(): Promise<string> {

    let result = await this.codeColumnHeader.getText();

    return result;

  };

  public async getDescriptionColumnHeaderText(): Promise<string> {

    let result = await this.descriptionColumnHeader.getText();

    return result;

  };

  public async getLevelRowBackgroundColor(rowIndex: number): Promise<string> {

    let result = await this.levelRows.get(rowIndex).getCssValue("background-color");

    return result;

  };

  public async getDescriptionErrorString(): Promise<string> {

    let result = await this.descError.getText();

    return result;

  };

  public async getCodeErrorString(): Promise<string> {

    let result = await this.codeError.getText();

    return result;

  };

  public async getWBSTableNameFromTheBreadcrumb(): Promise<string> {

    let result = await this.bcrumbWBSTableName.getText();

    return result;

  };

  public async getHierarchyLevelsApplied(): Promise<number> {

    let retrievedString = await this.levelsApplied.getText();

    let splittedString = retrievedString.split(": ");

    let result = Number.parseInt(splittedString[1]);

    return result;

  }

  public async isExpandCollapseIconDisplayed(indexNumber: number): Promise<boolean> {

    let result = await this.expandCollapseIcon.get(indexNumber).isDisplayed();

    return result;

  }

  public async isBlueBorderBottomDisplayedForCodeField(): Promise<boolean> {

    let result = await this.codeField.getCssValue("border-bottom-color");

    if(result === jsonCommon.borderBottomRgb.blueBorderBottom) {

      return true;

    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      
      return true;

    } else {

      return false;

    }

  };

  public async isRedBorderBottomDisplayedForDescriptionField(): Promise<boolean> {

    let result = await this.descField.getCssValue("border-bottom-color");

    if(result === jsonCommon.borderBottomRgb.redBorderBottom) {

      return true;

    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      
      return true;

    } else {

      return false;

    }
    
  };

  public async isRedBorderBottomDisplayedForCodeField(): Promise<boolean> {

    let result = await this.codeField.getCssValue("border-bottom-color");

    if(result === jsonCommon.borderBottomRgb.redBorderBottom) {

      return true;

    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      
      return true;

    } else {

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

    let result = await this.codeInput.getAttribute('title');

    return result;

  };

  public async getCodeLength(): Promise<number> {

    let result = await this.getCode();

    let len = result.length;

    return len;

  };

  public async clickOnBreadCrumb(): Promise<void> {

    await this.breadcrumb.click();
    
  }

};