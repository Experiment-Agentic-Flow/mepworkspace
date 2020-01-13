import { element, by, protractor, promise } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";
import { CLGlobals } from "../../globals/cost-library-global";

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
  escButton = element(by.css("i[class='ticons ticons-content_close close-button']"));
  escText = element(by.id("esc-text"));
  nameLabel = element(by.id("nameLabel"));
  wbsLabel = element(by.id("cl-wizard-wbs-title"));
  multiPricingLabel = element(by.id("multi-pricing-title"));
  multiPricingToggleButton = element(by.css("div[id='cost-center-toggle-button'] div i"));
  multiPricingHintText = element(by.id("enable-multi-pricing"));

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.createButton.isEnabled();
  };

  public async isEscButtonDisplayed(): Promise<boolean> {
    return await this.escButton.isDisplayed().then(() => {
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
    return CLGlobals.costLibraryName = await this.costLibraryName.getText();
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

  public async enterCostLibraryname(name: string): Promise<void> {
    await this.clearCostLibraryName();
    await this.costLibraryName.sendKeys(name);
  };

  public async getNameErrorString(): Promise<string> {
    return await this.nameError.getText();
  };

  public async clickNameField(): Promise<void> {
    await this.costLibraryName.click();
  };

  public async clickEscButton(): Promise<void> {
    await browserWaitUntilVisibilityOf(this.escButton, CostLibraryCreationPage.timeout);
    await this.escButton.click();
  };

  public async pressOnEscKey(): Promise<void> {
    await this.costLibraryName.sendKeys(protractor.Key.ESCAPE);
    await this.escButton.click();
    await pageScrollBottom();
    await browserWaitUntilVisibilityOf(systemLevelTablePage.newTablebutton, CostLibraryCreationPage.timeout);
  };

  public async multiDimensionalToggleIsDisable(): Promise<string> {
    return await this.multiPricingToggleButton.getAttribute('class')
  };

  public async clearCostLibraryName(): Promise<void> {
    await this.costLibraryName.click();

    for (let i = 101; i > 0; i--) {
      await this.costLibraryName.sendKeys(protractor.Key.BACK_SPACE);
    };
  };

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOne(): Promise<boolean> {
    await this.getCostLibraryName();
    if (CLGlobals.costLibraryName.length === 101) {
      return true;
    }

    else {
      return false;
    }
  };

};