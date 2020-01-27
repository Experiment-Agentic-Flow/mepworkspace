import { element, by, protractor } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";
import { generateUniqueName } from "../../common/utils/name-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const jsonClCreation = require('../../costLibraryCreationWizard/testData/data.json');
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
  addNewCCtext = element(by.id("add-new-cost-center-text"));
  costCenterTextInput = element(by.id("cl-wizard-costcenter-input"));
  wbschips = element.all(by.css("div[id='cl-wizard-wbs-list'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']"));

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.createButton.isEnabled().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isEscButtonDisplayed(): Promise<boolean> {
    return await this.escIcon.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async isMultiPricingToggleDisplayed(): Promise<boolean> {
    return await this.multiPricingToggleButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getExcButtonText(): Promise<string> {
    return await this.escText.getText();
  };

  public async getCreateButtonText(): Promise<string> {
    return await this.createButtonText.getText();
  };

  public async getNameLabelText(): Promise<string> {
    return await this.nameLabel.getText();
  };

  public async getWBSLabelText(): Promise<string> {
    return await this.wbsLabel.getText();
  };

  public async getMultiPricingLabelText(): Promise<string> {
    return await this.multiPricingLabel.getText();
  };

  public async getMultiPricingHintText(): Promise<string> {
    return await this.multiPricingHintText.getText();
  };

  public async getCostLibraryName(): Promise<string> {
    return await this.costLibraryName.getAttribute('ng-reflect-model');
  };

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.namebar.getCssValue("border-bottom-color");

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

  public async isNameFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.namebar.getCssValue("border-bottom-color");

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

  public async isNameFieldBorderBottomWhite(): Promise<boolean> {
    let result = await this.namebar.getCssValue("border-bottom-color");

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

  public async clearTheCLName() {
    await this.costLibraryName.click();

    for (let i = 101; i > 0; i--) {
      await this.costLibraryName.sendKeys(protractor.Key.BACK_SPACE);
    }
  };

  public async enterCostLibraryname(): Promise<void> {
    await this.costLibraryName.sendKeys(generateUniqueName());
  };

  public async enterCostCentername(): Promise<void> {
    await this.costCenterTextInput.clear();
    await this.costCenterTextInput.sendKeys(jsonClCreation.inputText.costCenterName);
  };

  public async getNameErrorString(): Promise<string> {
    return await this.nameError.getText();
  };

  public async clickOnNameField(): Promise<void> {
    await this.costLibraryName.click();
  };

  public async clickOnEscButton(): Promise<void> {
    await this.escIcon.click();
    await pageScrollBottom();
    await browserWaitUntilVisibilityOf(systemLevelTablePage.newTablebutton, CostLibraryCreationPage.timeout);
  };

  public async clickMultiPricingToggle(): Promise<void> {
    await this.multiPricingToggleButton.click();
  };

  public async clickOnWBSChip(): Promise<void> {
    await this.wbschips.first().click();
  };

  public async clickOnAddNewCostCenter(): Promise<void> {
    await this.addNewCCtext.click();
  };

  public async clickOnCreateButton(): Promise<void> {
    await this.createButton.click();
  };

}