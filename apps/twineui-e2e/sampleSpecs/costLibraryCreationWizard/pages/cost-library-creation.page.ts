import { element, by } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const systemLevelTablePage = new SystemLevelTablePage();

export class CostLibraryCreationPage {
  
  static timeout = 60000;

  wizardTitle = element(by.id("wizard1-title"));
  createButton = element(by.id('createButton'));
  createButtonText = element(by.css("button[id='createButton'] span"));
  costLibraryName = element(by.id('name'));
  namebar = element(by.id("nameBar"));
  nameError = element(by.id("nameError"));
  escIcon = element(by.css("i[class='ticons ticons-content_close close-button']"));
  escText = element(by.id("esc-text"));
  nameLabel = element(by.id("nameLabel"));
  wbsLabel = element(by.id("cl-wizard-wbs-title"));
  multiPricingLabel = element(by.id("multi-pricing-title"));
  multiPricingToggleButton = element(by.id("cost-center-toggle-button"));
  multiPricingHintText = element(by.id("enable-multi-pricing"));

  public async isCreateButtonEnabled(): Promise<boolean> {

    let result = await this.createButton.isEnabled();

    return result;

  };

  public async isEscButtonDisplayed(): Promise<boolean> {

    let result = await this.escIcon.isDisplayed();

    return result;

  };

  public async isMultiPricingToggleDisplayed(): Promise<boolean> {

    let result = await this.multiPricingToggleButton.isDisplayed();

    return result;

  };

  public async getExcButtonText(): Promise<string> {

    let result = await this.escText.getText();

    return result;

  };

  public async getCreateButtonText(): Promise<string> {

    let result = await this.createButtonText.getText();

    return result;

  };

  public async getNameLabelText(): Promise<string> {

    let result = await this.nameLabel.getText();

    return result;

  };

  public async getWBSLabelText(): Promise<string> {

    let result = await this.wbsLabel.getText();

    return result;

  };

  public async getMultiPricingLabelText(): Promise<string> {

    let result = await this.multiPricingLabel.getText();

    return result;

  };

  public async getMultiPricingHintText(): Promise<string> {

    let result = await this.multiPricingHintText.getText();

    return result;

  };

  public async getCostLibraryName(): Promise<string> {

    let result = await this.costLibraryName.getAttribute('ng-reflect-model');

    return result;

  };

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {

    let result = await this.namebar.getCssValue("border-bottom-color");

    if(result === jsonCommon.borderBottomRgb.blueBorderBottom) {

      return true;

    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      
      return true;

    } else {

      return false;

    }

  };

  public async isNameFieldBorderBottomRed(): Promise<boolean> {

    let result = await this.namebar.getCssValue("border-bottom-color");

    if(result === jsonCommon.borderBottomRgb.redBorderBottom) {

      return true;

    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      
      return true;

    } else {

      return false;

    }

  };

  public async isNameFieldBorderBottomWhite(): Promise<boolean> {

    let result = await this.namebar.getCssValue("border-bottom-color");

    if(result === jsonCommon.borderBottomRgb.whiteBorderBottom) {

      return true;

    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      
      return true;

    } else {

      return false;

    }

  };

  public async enterCostLibraryname(name:string): Promise<void> {

    await this.costLibraryName.clear();

    await this.costLibraryName.sendKeys(name);

  };

  public async getNameErrorString(): Promise<string> {

    let result = await this.nameError.getText();

    return result;

  };

  public async clickOnNameField(): Promise<void> {

   await this.costLibraryName.click();

  };

  public async clickOnEscButton(): Promise<void> {

    await this.escIcon.click();

    await pageScrollBottom();

    await browserWaitUntilVisibilityOf(systemLevelTablePage.newTablebutton, CostLibraryCreationPage.timeout);

  };

}