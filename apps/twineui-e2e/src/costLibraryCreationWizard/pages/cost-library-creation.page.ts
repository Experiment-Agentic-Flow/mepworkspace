import { element, by, protractor, promise, browser } from "protractor";
import { SystemLevelTablePage } from "../../systemLevelTable/pages/system-level-table.page";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { pageScrollBottom } from "../../common/utils/page-scroll-helper.util";
import { CLCreationGlobals } from "../../globals/cost-library-creation-global";
import { generateUniqueName } from "../../common/utils/name-helper.util";
import { async } from "q";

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
  costCenterError = element(by.id("cl-wizard-costcenterError"));
  escButton = element(by.css("i[class='ticons ticons-content_close close-button']"));
  escText = element(by.id("esc-text"));
  nameLabel = element(by.id("nameLabel"));
  wbsLabel = element(by.id("cl-wizard-wbs-title"));
  multiPricingLabel = element(by.id("multi-pricing-title"));
  multiPricingToggleButton = element(by.css("div[id='cost-center-toggle-button'] div i"));
  multiPricingHintText = element(by.id("enable-multi-pricing"));
  wbschips = element.all(by.css("div[id='cl-wizard-wbs-list'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']"));
  costCenterBar = element(by.id("cl-wizard-costcenter"));
  costCenterInput = element(by.id("cl-wizard-costcenter-input"));
  addCostCenterDropDown = element(by.id("add-new-cost-center-row"));
  costCenterChips = element.all(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']"));
  costCenterChipTexts = element.all(by.css("div[class='text-input-div-border w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'] div[class='chip-text useEllipses']"));


  public async isCreateButtonEnabledDisable(): Promise<boolean> {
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
    return CLCreationGlobals.costLibraryName = await this.costLibraryName.getText();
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
    };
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
    };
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
    };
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
    if (CLCreationGlobals.costLibraryName.length === 101) {
      return true;
    }

    else {
      return false;
    };
  };

  public async selectWBSChip(indexNumber: number): Promise<void> {
    await this.wbschips.get(indexNumber).click();
  };

  public async isWBSChipSelectedBlue(indexNumber: number): Promise<boolean> {
    let result = await this.wbschips.get(indexNumber).getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
      return true;
    }

    else {
      return false;
    };
  };

  public async enterNewCLName(newName: string = generateUniqueName()) {
    await this.clearCostLibraryName();
    await this.costLibraryName.sendKeys(newName);
  };

  //Method to retrive list of WBS chips
  public async retrieveListOfWBSChipsAndCompareItWithOnlineWBSTables(): Promise<any> {
    const arr = [];
    await this.wbschips.each(async (chip) => {
      await browser.actions().mouseMove(chip).perform();
      await chip.getText().then(async (wbs) => {
        const wbsUppercase = wbs.toUpperCase();
        await arr.push(wbsUppercase);
        CLCreationGlobals.wbsChipsList = arr.sort();
      });
    });
    return CLCreationGlobals.wbsChipsList;
  };

  public async isWBSChipUnSelected(): Promise<any> {
    let results
    await this.wbschips.each(async (chip) => {
      let result = await chip.getCssValue("background-color");

      if (result === jsonCommon.colorCodeRgb.deselectedChipBgColor) {
        results = true;
      }

      else if (result === jsonCommon.colorCodeRgba.deselectedChipBgColor) {
        results = true;
      }

      else {
        results = false;
      };
    });
    return results;
  };

  //Method to select all the available WBS chips by clicking on each one of those
  public async eachAndEveryChipShouldBeClickable(): Promise<any> {
    let results
    await this.wbschips.each(async (chip) => {
      await browser.actions().mouseMove(chip).perform();
      await chip.click().then(async () => {
        let result = await chip.getCssValue("background-color");
        if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
          results = true;
        }

        else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
          results = true;
        }

        else {
          results = false;
        };
      });
    });
    return results;
  };

  public async enableMultiPricingToggle(): Promise<any> {
    await this.multiPricingToggleButton.click();
    let result = await this.costCenterBar.getCssValue("border-bottom-color");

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

  public async disableMultiPricingToggle(): Promise<any> {
    await this.multiPricingToggleButton.click();
  }

  public async isCostCenterFieldBorderBottomRed(): Promise<boolean> {
    let result = await this.costCenterBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async isCostCenterFieldBorderBottomBlue(): Promise<boolean> {
    let result = await this.costCenterBar.getCssValue("border-bottom-color");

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

  public async isCostCenterFieldBorderBottomWhite(): Promise<boolean> {
    let result = await this.costCenterBar.getCssValue("border-bottom-color");

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    }

    else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    }

    else {
      return false;
    };
  };

  public async clickAddCostCenterOption(): Promise<void> {
    await this.addCostCenterDropDown.click();
  };

  public async addingANewCCName(newName: string = generateUniqueName()) {
    await this.costCenterInput.sendKeys(newName);
    await this.clickAddCostCenterOption();
  };

  public async addingANewCCNameByPressingEnterKey(newName: string = generateUniqueName()) {
    await this.costCenterInput.sendKeys(newName);
    await this.costCenterInput.sendKeys(protractor.Key.ENTER);
  };

  public async newlyAddedCostCenterChip(indexNumber: number): Promise<boolean> {
    return await (this.costCenterChips.get(indexNumber)).isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async clearCostCenterName(): Promise<void> {
    await this.costCenterInput.click();

    for (let i = 101; i > 0; i--) {
      await this.costCenterInput.sendKeys(protractor.Key.BACK_SPACE);
    };
  };

  public async enterDuplicateCostCentername(indexNumber: number): Promise<void> {
    await this.clearCostCenterName();
    return await (this.costCenterChipTexts.get(indexNumber)).getText().then(async (value) => {
    await this.costCenterInput.sendKeys(value);
    })
  };

  public async getCostCenterErrorString(): Promise<string> {
    return await this.costCenterError.getText();
  };

  public async costCenterCaseInsensitive(indexNumber: number): Promise<void> {
    await this.clearCostCenterName();
    let result = await (this.costCenterChipTexts.get(indexNumber)).getText();
    await this.costCenterInput.sendKeys(result.toLowerCase());
  }

};