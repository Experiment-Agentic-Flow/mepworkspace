import { element, by, protractor, promise, browser } from 'protractor';
import { SystemLevelTablePage } from '../../systemLevelTable/pages/system-level-table.page';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { pageScrollBottom } from '../../common/utils/page-scroll-helper.util';
import { CLCreationGlobals } from '../../globals/cost-library-creation-global';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { ItemsPage } from '../../itemsPage/pages/items-page.page';

const jsonCommon = require('../../common/testData/data.json');

const itemsPage = new ItemsPage();
const jsonClCreation = require('../../costLibraryCreationWizard/testData/data.json');
const systemLevelTablePage = new SystemLevelTablePage();

export class CostLibraryCreationPage {
  static timeout = 80000;

  wizardTitle = element(by.id('wizard1-title'));
  createButton = element(by.id('createButton'));
  createButtonText = element(by.css("button[id='createButton'] span"));
  name = element(by.id('name'));
  namebar = element(by.id('nameBar'));
  nameError = element(by.id('nameError'));
  costCenterError = element(by.id('cl-wizard-costcenterError'));
  escButton = element(by.css("i[class='ticons ticons-content_close close-button']"));
  escText = element(by.id('esc-text'));
  nameLabel = element(by.id('nameLabel'));
  wbsLabel = element(by.id('cl-wizard-wbs-title'));
  multiPricingLabel = element(by.id('multi-pricing-title'));
  multiPricingToggleButton = element(by.css("div[id='cost-center-toggle-button'] div i"));
  multiPricingHintText = element(by.id('enable-multi-pricing'));
  wbschips = element.all(
    by.css("div[id='cl-wizard-wbs-list'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']")
  );
  wbsChipText = element.all(by.css("div[id*='-text'][class='chip-text useEllipses']"));
  costCenterBar = element(by.id('cl-wizard-costcenter'));
  costCenterInputText = element(by.id('cl-wizard-costcenter-input'));
  addCostCenterOption = element(by.id('add-new-cost-center-row'));
  costCenterChips = element.all(
    by.css(
      "div[class='col w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect']"
    )
  );
  costCenterChipTexts = element.all(
    by.css(
      "div[class='col w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'] div[class='chip-text useEllipses']"
    )
  );
  costCenterChipRemoveIcon = element.all(
    by.css(
      "div[class='col w-100 main-scrollbar'] chip div[class='chip centerVertical d-flex flex-row bd-highlight noSelect'] div[class='chip-icon centerVertical']"
    )
  );
  costCenterEditBar = element(
    by.css("div[class='col w-100 main-scrollbar'] chip div[class='col text-input-div-medium text-input-div-flat-border']")
  );
  costCenterEditBarTextInput = element(
    by.css("div[class='flexColumnContainer'] chip div [class='text-input-medium ng-valid ng-dirty ng-touched']")
  );

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.createButton.isEnabled();
  }

  public async isEscButtonDisplayed(): Promise<boolean> {
    return await this.escButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isMultiPricingToggleDisplayed(): Promise<boolean> {
    return await this.multiPricingToggleButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getEscButtonText(): Promise<string> {
    return await this.escText.getText();
  }

  public async getCreateButtonText(): Promise<string> {
    return await this.createButtonText.getText();
  }

  public async getNameLabelText(): Promise<string> {
    return await this.nameLabel.getText();
  }

  public async getWBSLabelText(): Promise<string> {
    return await this.wbsLabel.getText();
  }

  public async getMultiPricingLabelText(): Promise<string> {
    return await this.multiPricingLabel.getText();
  }

  public async getMultiPricingHintText(): Promise<string> {
    return await this.multiPricingHintText.getText();
  }

  public async getCostLibraryName(): Promise<string> {
    return (CLCreationGlobals.costLibraryName = await this.name.getAttribute('title'));
  }

  public async getWizardTitle(): Promise<string> {
    return await this.wizardTitle.getText();
  }

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.namebar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.namebar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isNameFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.namebar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async enterCostLibraryname(name: string = generateUniqueName(4)) {
    await this.clearCostLibraryName();
    await this.name.sendKeys(name);
    await this.getCostLibraryName();
  }

  public async enterCostCentername(): Promise<void> {
    await this.costCenterInputText.clear();
    await this.costCenterInputText.sendKeys(jsonClCreation.inputText.costCenterName);
  }

  public async getNameErrorString(): Promise<string> {
    await this.name.click();
    return await this.nameError.getText();
  }

  public async clickNameField() {
    await this.name.click();
  }

  public async clickEscButton() {
    await browserWaitUntilVisibilityOf(this.escButton, CostLibraryCreationPage.timeout);
    await this.escButton.click();
  }

  public async isMultiDimensionalPricingToggleEnabled(): Promise<boolean> {
    const result = await this.multiPricingToggleButton.getAttribute('class');

    if (result === 'ticons ticons-toggle_on') {
      return true;
    } else {
      return false;
    }
  }

  public async clearCostLibraryName() {
    await this.name.click();

    for (let i = 101; i > 0; i--) {
      await this.name.sendKeys(protractor.Key.BACK_SPACE);
    }
  }

  public async isKeystrokeStopsOnReachingMaxLengthPlusOne(): Promise<boolean> {
    await this.getCostLibraryName();

    if (CLCreationGlobals.costLibraryName.length === 101) {
      return true;
    } else {
      return false;
    }
  }

  public async selectDeselectDesiredWBSChip(wbsName): Promise<any> {
    await this.wbsChipText
      .filter(async wbsChip => {
        const wbsChipName = await wbsChip.getText();
        return wbsChipName === wbsName;
      })
      .click();
  }

  public async selectDeselectAWBSChip(indexNumber: number): Promise<string> {
    await this.wbschips.get(indexNumber).click();
    return (CLCreationGlobals.wbsChipText = await this.wbschips.get(indexNumber).getText());
  }

  public async selectDeselectAllWBSChip(): Promise<any> {
    const result = await this.wbsChipText.count();
    for (let i = 0; i <= result-1 ; i++) {
      const wbsName = await this.wbschips.get(i).getText();
      await this.wbsChipText
      .filter(async wbsChip => {
        const wbsChipName = await wbsChip.getText();
        return wbsChipName === wbsName;
      })
      .click();
      // await console.log("this.wbschips[i]")
      // await console.log(wbsName);
      // await wbsName.click();
    }
  }

  public async isSelectedWBSChipBlueInColor(indexNumber: number): Promise<boolean> {
    const result = await this.wbschips.get(indexNumber).getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
      return true;
    } else {
      return false;
    }
  }

  public async isDeselectedWBSChipGreyInColor(indexNumber: number): Promise<boolean> {
    const result = await this.wbschips.get(indexNumber).getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.deselectedChipBgColor) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.deselectedChipBgColor) {
      return true;
    } else {
      return false;
    }
  }

  public async retrieveListOfAvailableWBSChipsAndCompareItWithOnlineWBSTables(): Promise<any> {
    const arr = [];
    await this.wbschips.each(async chip => {
      await browser
        .actions()
        .mouseMove(chip)
        .perform();
      await chip.getText().then(async wbs => {
        const wbsUppercase = wbs.toUpperCase();
        await arr.push(wbsUppercase);
        CLCreationGlobals.availableWBSChipsForSelection = arr.sort();
      });
    });
    return CLCreationGlobals.availableWBSChipsForSelection;
  }

  public async isAllTheAvailableWBSChipsIsInDeselectedState(): Promise<any> {
    let results;
    await this.wbschips.each(async chip => {
      const result = await chip.getCssValue('background-color');

      if (result === jsonCommon.colorCodeRgb.deselectedChipBgColor) {
        results = true;
      } else if (result === jsonCommon.colorCodeRgba.deselectedChipBgColor) {
        results = true;
      } else {
        results = false;
      }
    });
    return results;
  }

  public async eachAndEveryWBSChipShouldBeSelectable(): Promise<any> {
    let results;
    await this.wbschips.each(async chip => {
      await browser
        .actions()
        .mouseMove(chip)
        .perform();
      await chip.click().then(async () => {
        const result = await chip.getCssValue('background-color');
        if (result === jsonCommon.colorCodeRgb.selectedChipBgColor) {
          results = true;
        } else if (result === jsonCommon.colorCodeRgba.selectedChipBgColor) {
          results = true;
        } else {
          results = false;
        }
      });
    });
    return results;
  }

  public async enableDisableMultiDimensionalPricing() {
    await this.multiPricingToggleButton.click();
  }

  public async isCostCenterBoundingBoxDisplayed(): Promise<boolean> {
    return await this.costCenterBar.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async isCostCenterFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.costCenterBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCostCenterFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.costCenterBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCostCenterFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.costCenterBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clickAddCostCenterOption() {
    await this.addCostCenterOption.click();
  }

  public async clickCostCenterBoundingBox() {
    await this.costCenterInputText.click();
  }

  public async getCCTextInputBar(): Promise<string> {
    return (CLCreationGlobals.costCenterTextInputBar = await this.costCenterInputText.getAttribute('title'));
  }

  public async addACoupleOfCCChips(newName1: string = generateUniqueName(4), newName2: string = generateUniqueName(4)) {
    await this.addNewCC(newName1);
    await this.addNewCC(newName2);
  }

  public async addNewCC(newName: string = generateUniqueName(4)) {
    await this.costCenterInputText.sendKeys(newName);
    await this.getCCTextInputBar();
    await this.clickAddCostCenterOption();
  }

  public async addNewCCUsingEnterKey(newName: string = generateUniqueName(4)) {
    await this.costCenterInputText.sendKeys(newName);
    await this.getCCTextInputBar();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
  }

  public async isNewlyAddedCCChipPopulatedInTheCostCenterBoundingBox(indexNumber: number): Promise<boolean> {
    return await this.costCenterChips
      .get(indexNumber)
      .isDisplayed()
      .then(
        () => {
          return true;
        },
        () => {
          return false;
        }
      );
  }

  public async clearCostCenterName() {
    await this.costCenterInputText.click();

    for (let i = 101; i > 0; i--) {
      await this.costCenterInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.costCenterInputText.sendKeys(protractor.Key.DELETE);
    }
  }

  public async clearCostCenterEditBar(): Promise<void> {
    await this.costCenterEditBarTextInput.click();

    for (let i = 101; i > 0; i--) {
      await this.costCenterInputText.sendKeys(protractor.Key.BACK_SPACE);
      await this.costCenterInputText.sendKeys(protractor.Key.DELETE);
    }
  }

  public async getCostCenterErrorString(): Promise<string> {
    return await this.costCenterError.getText();
  }

  public async isKeystrokeStopsOnReachingMaxLengthPlusOneInCostCenter(): Promise<boolean> {
    await this.getCCTextInputBar();
    if (CLCreationGlobals.costCenterTextInputBar.length === 31) {
      return true;
    } else {
      return false;
    }
  }

  public async getCostCenterChipText(indexNumber: number): Promise<string> {
    return (CLCreationGlobals.costCenterChipText = await this.costCenterChipTexts.get(indexNumber).getText());
  }

  public async removeACostCenterChip(indexNumber: number) {
    await this.costCenterChipRemoveIcon.get(indexNumber).click();
  }

  public async doubleClickCostCenterChip(indexNumber: number) {
    await browser
      .actions()
      .doubleClick(this.costCenterChips.get(indexNumber))
      .perform();
    await browser.sleep(6000);
  }

  public async isCCEditBarBlueInColor(): Promise<boolean> {
    const result = await this.costCenterEditBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCCEditBarRedInColor(): Promise<boolean> {
    const result = await this.costCenterEditBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isKeystrokeStopsOnReachingMaxLengthPlusOneInCCEditBar(): Promise<boolean> {
    await this.getCCEditBarText();
    if (CLCreationGlobals.costCenterEditBarText.length === 31) {
      return true;
    } else {
      return false;
    }
  }

  public async getCCEditBarText(): Promise<string> {
    return (CLCreationGlobals.costCenterEditBarText = await this.costCenterEditBarTextInput.getAttribute('title'));
  }

  public async clickCostLibraryCreateButton() {
    await this.createButton.click();
    await browserWaitUntilVisibilityOf(itemsPage.bcrumbCLName, CostLibraryCreationPage.timeout);
    await browser.sleep(2000);
  }
}
