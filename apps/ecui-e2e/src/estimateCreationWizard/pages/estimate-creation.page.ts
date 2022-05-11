import { element, by, protractor, promise, browser } from 'protractor';
import { browserWaitUntilInvisibilityOf, browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';
import { ItemsPageGlobals } from '../../globals/items-page-global';
import { waitUntilElementIsPresent } from '../../common/utils/browser-wait-helper.util';
import { CommonGlobals } from '../../globals/common-global';

const jsonCommon = require('../../common/testData/data.json');

export class EstimateCreationPage {
  static timeout = 60000;

  wizardTitle = element(by.id("wizard-title"));
  escButton = element(by.id("esc-text"));
  createButton = element(by.id("okButton"));
  estimateName = element(by.id("estimate-name"));
  estimateNameBar = element(by.id("estimate-nameBar"));
  nameError = element(by.id("estimate-nameError"));
  projectSize = element(by.id("project-size"));
  projectSizeBar = element(by.id("project-sizeBar"));
  projectSizeError = element(by.id("project-sizeError"));
  unitsDropDownArrow = element(by.className("ticons ticons-arrow_drop_down"));
  unitsError = element(by.id("units-comboError"));
  unitsComboBox = element(by.id("units-comboInput"));
  unitsComboboxList = element(by.id("units-comboDropDown"));
  unitsComboboxListItems = element.all(by.css("ul[id*='units-comboDropDown'] li"));
  unitsInputBar = element(by.id('units-comboInputBar'));

  public async getWizardTitle(): Promise<string> {
    return await this.wizardTitle.getText();
  }

  public async clickEscButton() {
    await browserWaitUntilVisibilityOf(this.escButton, EstimateCreationPage.timeout);
    await this.escButton.click();
  }

  public async getEscButtonText() {
    return await this.escButton.getText();
  }

  public async clickCreateButton() {
    await browserWaitUntilVisibilityOf(this.escButton, EstimateCreationPage.timeout);
    await this.createButton.click();
    await browserWaitUntilInvisibilityOf(CommonGlobals.busySpinner, EstimateCreationPage.timeout);
  }

  public async clearEstimateName() {
    await this.estimateName.click();
    await this.getEstimateName();

    for (let i = EstimateCreationGlobals.estimateName.length; i > 0; i--) {
      await this.estimateName.sendKeys(protractor.Key.BACK_SPACE);
      await this.estimateName.sendKeys(protractor.Key.DELETE);
    }
  }

  public async clearProjectSize() {
    await this.projectSize.click();

    for (let i = 20; i > 0; i--) {
      await this.projectSize.sendKeys(protractor.Key.BACK_SPACE);
      await this.projectSize.sendKeys(protractor.Key.DELETE);
    }
  }

  public async getEstimateName(): Promise<string> {
    return (EstimateCreationGlobals.estimateName = await this.estimateName.getAttribute('title'));
  }

  public async doesKeystrokeStopsOnReachingMaxLengthPlusOneName(): Promise<boolean> {
    await this.getEstimateName();
    if (EstimateCreationGlobals.estimateName.length === 257) {
      return true;
    } else {
      return false;
    }
  }

  public async getProjectSize(): Promise<number> {
    return (EstimateCreationGlobals.projectSize = Number(await this.projectSize.getAttribute('title')));
  }

  public async editEstimateName(name: string = generateUniqueName(4)) {
    await this.clearEstimateName();
    await this.estimateName.sendKeys(name);
    await this.getEstimateName();
  }

  public async editProjectSize(size: number) {
    await this.clearProjectSize();
    await this.projectSize.sendKeys(size);
    await this.getProjectSize();
  }

  public async isNameFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.estimateNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.estimateNameBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.createButton.isEnabled();
  }

  public async getNameErrorString(): Promise<string> {
    return await this.nameError.getText();
  }

  public async isProjectSizeFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.projectSizeBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isProjectSizeFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.projectSizeBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getProjectSizeErrorString(): Promise<string> {
    return await this.projectSizeError.getText();
  }

  public async getUnitsDropdownValue(): Promise<any> {
    return (EstimateCreationGlobals.unit = await this.unitsComboBox.getAttribute('title'));
  }

  public async clickUnitsCombobox() {
    await this.unitsComboBox.click();
  }

  public async clickUnitsComboboxDropDownArrow() {
    await this.unitsDropDownArrow.click();
  }

  public async isUnitsDropdownListDisplayed(): Promise<boolean> {
    return await this.unitsComboboxList.isPresent().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getUnitsDropdownListItems(): Promise<any> {
    EstimateCreationGlobals.unitsDropdownListItems = await new Array();
    await this.unitsComboboxListItems.each(async item => {
      await waitUntilElementIsPresent(item);
      await browser
        .actions()
        .mouseMove(item)
        .perform();
      const unit = await item.getText();
      await EstimateCreationGlobals.unitsDropdownListItems.push(unit.toLocaleLowerCase());
    });
    return EstimateCreationGlobals.unitsDropdownListItems.sort();
  }

  public async isRelevantSuggestionsDisplayedForTheEnteredSearchTerm(searchTerm: string): Promise <boolean> {
    await this.getUnitsDropdownListItems();
    return await EstimateCreationGlobals.unitsDropdownListItems.every((x => x.toString().includes(searchTerm)));
  };

  public async assignAnUnit(unitToBeSelected: string) {
    await this.unitsComboboxListItems
      .filter(async unit => {
        await browser.actions().mouseMove(unit).perform();
        const unitName = await unit.getText();
        return unitName.trim() === unitToBeSelected;
      })
      .click();
    await this.getUnitsDropdownValue();
  }

  public async clearTheUnitsField() {
    await this.clickUnitsCombobox();
    await this.getUnitsDropdownValue();
    for (let i = EstimateCreationGlobals.unit.length; i > 0; i--) {
      await this.unitsComboBox.sendKeys(protractor.Key.BACK_SPACE);
      await this.unitsComboBox.sendKeys(protractor.Key.DELETE);
    }
  }

  public async getUnitsFieldErrorString(): Promise<string> {
    return await this.unitsError.getText();
  }

  public async isUnitFieldBorderBottomWhite(): Promise<boolean> {
    const result = await this.unitsInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }
}
