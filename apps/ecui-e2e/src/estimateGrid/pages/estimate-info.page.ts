import { element, by, browser, protractor } from 'protractor';
import { EstimateCreationGlobals } from '../../globals/estimate-creation-global';
import { generateUniqueName } from '../../common/utils/name-helper.util';

const jsonCommon = require('../../common/testData/data.json');

export class EstimateInfoPage {
  estimateNameTextInputBar = element(by.id('estimate-nameBar'));
  estimateInfoUnitsComboBox = element(by.id('units-comboInput'));
  estimateNameInputField = element(by.id('estimate-name'));
  estimateNameInputFieldError = element(by.className('speech-bubble speech-bubble-overlay'));
  estimateInfoProjectSize = element(by.id('project-size'));

  public async isEstimateNameFieldBorderBottomBlue(): Promise<boolean> {
    await browser.sleep(1000);
    const result = await this.estimateNameTextInputBar.getCssValue('border-bottom-color');
    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateNameFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.estimateNameTextInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getUnitsDropdownValue(): Promise<any> {
    return (EstimateCreationGlobals.unit = await this.estimateInfoUnitsComboBox.getAttribute('title'));
  }

  public async clickUnitsCombobox() {
    await this.estimateInfoUnitsComboBox.click();
  }

  public async getEstimateName(): Promise<string> {
    return (EstimateCreationGlobals.estimateName = await this.estimateNameInputField.getAttribute('title'));
  }

  public async clickEstimateNameInputField() {
    await this.estimateNameInputField.click();
  }

  public async clearEstimateName() {
    await this.estimateNameInputField.click();
    await this.getEstimateName();

    for (let i = EstimateCreationGlobals.estimateName.length; i > 0; i--) {
      await this.estimateNameInputField.sendKeys(protractor.Key.BACK_SPACE);
      await this.estimateNameInputField.sendKeys(protractor.Key.DELETE);
    }
  }

  public async getEstimateNameErrorString(): Promise<string> {
    return await this.estimateNameInputFieldError.getText();
  }

  public async clearProjectSize() {
    await this.estimateInfoProjectSize.click();

    for (let i = 20; i > 0; i--) {
      await this.estimateInfoProjectSize.sendKeys(protractor.Key.BACK_SPACE);
      await this.estimateInfoProjectSize.sendKeys(protractor.Key.DELETE);
    }
  }
  
  public async getProjectSize(): Promise<number> {
    return (EstimateCreationGlobals.projectSize = Number(await this.estimateInfoProjectSize.getAttribute('title')));
  }

  public async editProjectSize(projectSize: number = Number(generateUniqueName(4))) {
    await this.clearProjectSize();
    await this.estimateInfoProjectSize.sendKeys(projectSize);
    await this.getProjectSize();
  }

  public async editEstimateName(name: string = generateUniqueName(4)) {
    await this.clearEstimateName();
    await this.estimateNameInputField.sendKeys(name);
    await this.getEstimateName();
  }
}
