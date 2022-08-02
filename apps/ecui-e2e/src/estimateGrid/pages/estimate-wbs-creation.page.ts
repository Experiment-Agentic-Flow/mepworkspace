import { element, by, browser, protractor } from 'protractor';
import { browserWaitUntilVisibilityOf } from '../../common/utils/browser-wait-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';
import {
  waitForExpectedConditionsUsingAndOperator,
  waitForTextToBePresentInElement
} from '../../common/utils/browser-wait-helper.util';
import { EstimateWBSGlobals } from '../../globals/estimate-wbs-globals';
import { EstimateRightPanelPage } from './right-panel.page';

const jsonEstimateGridData = require('../testData/data.json');
const jsonCommon = require('../../common/testData/data.json');

export class EstimateWBSCreationPage {
  static timeout = 30000;

  estimateWBSCreateNewButton = element(by.id('estimate-create-wbs-buttonButton'));
  estimateWBSCreateButton = element(by.id('createButton'));
  estimateWBSNameFieldLabel = element(by.id('nameLabel'));
  sidePanelTitle = element(by.css("div[class='col panel-title']"));
  estimateWBSNameList = element.all(by.className('col pl-3 wbs-type-name text-truncate'));
  estimateWBSNameFieldBar = element(by.id('nameBar'));
  estimateWBSNameInputField = element(by.css("input[id='name']"));
  estimateWBSNameFieldError = element(by.id('nameError'));
  estimateWBSCreationCancelButton = element(by.id('estimate-add-item-cancel-buttonButton'));
  estimateWBSHierarchyLevelsInput = element(by.css("input[id='wbs-hierarchy-input']"));
  estimateWBSPlusSpinner = element(by.className('ticons ticons-add plus-minus-icon'));
  estimateWBSMinusSpinner = element(by.className('ticons ticons-subtract plus-minus-icon'));
  estimateWBSLevelNameTextInput = element.all(by.css("input[id*='wbsType']"));
  estimateWBSHierarchyLevelsInputBar = element(by.id('wbs-hierarchy-inputBar'));
  estimateWBSHierarchyLevelsInputError = element(by.id('wbs-hierarchy-inputError'));
  estimateWBSLevelNameTextInputBar = element.all(by.css("div[id*='wbsType']"));
  estimateWBSLevelNameError = element.all(by.css("div span[id*='wbsType']"));
  estimateWBSLevelNameInfoIcon = element.all(by.id('text-input-hover-error-icon'));
  estimateWBSMoreButton = element.all(by.id('wbs-more-menuButton'));
  estimateWBSMoreDelete = element.all(by.id('bsdropdown-noroute-item-Delete'));
  estimateWBSSnackbar = element(by.id('snackbar-text'));
  estimateWBSMoreButtonList = element.all(by.id('wbs-more-menuList'));

  estimateWBSDeleteConfModalOkButton = element(
    by.xpath(
      "//div[contains(@id,'title-bs-confirm')][contains(text(),'Confirm Delete WBS')]//following-sibling::div[contains(@id,'buttons')]//child::primary-button//child::button[contains(@id,'ok-bs-confirm')]"
    )
  );
  estimateWBSDeleteConfModalCancelButton = element(
    by.xpath(
      "//div[contains(@id,'title-bs-confirm')][contains(text(),'Confirm Delete WBS')]//following-sibling::div[contains(@id,'buttons')]//child::primary-button//child::button[contains(@id,'cancel-bs-confirm')]"
    )
  );

  estimateWBSDeleteConfModal = element(
    by.xpath(
      "//div[contains(@id,'dialog-bs-confirm')]//child::div[contains(@id,'title-bs-confirm')][contains(text(),'Confirm Delete WBS')]"
    )
  );
  estimateWBSDeleteConfModalDescription = element(
    by.xpath(
      "//div[contains(@id,'title-bs-confirm')][contains(text(),'Confirm Delete WBS')]//following-sibling::div[contains(@id,'paragraphs-bs-confirm')]"
    )
  );
  estimateWBSDeleteConfModalTitle = element(
    by.xpath("//div[contains(@id,'title-bs-confirm')][contains(text(),'Confirm Delete WBS')]")
  );
  public async clickEstimateWBSCreateNewButton() {
    await this.estimateWBSCreateNewButton.click();
  }

  public async clickEstimateWBSCreateButton() {
    await this.estimateWBSCreateButton.click();
  }

  //   public async getSidePanelTitle(): Promise<string> {
  //     await browserWaitUntilVisibilityOf(this.sidePanelTitle, EstimateWBSCreationPage.timeout);
  //     return await this.sidePanelTitle.getText();
  //   }

  public async getEstimateWBSNameTextInputLabel(): Promise<string> {
    return await this.estimateWBSNameFieldLabel.getText();
  }

  public async getTheNameOfAnyExistingEstimateWBSTable(): Promise<string> {
    return (EstimateWBSGlobals.existingEstimateWBSTableName = await this.estimateWBSNameList.first().getText());
  }

  public async isEstimateWBSNameTextInputFieldBorderBottomRed(): Promise<boolean> {
    const result = await this.estimateWBSNameFieldBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSNameTextInputFieldBorderBottomBlue(): Promise<boolean> {
    const result = await this.estimateWBSNameFieldBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async clickEstimateWBSNameTextInputField() {
    await this.estimateWBSNameInputField.click();
  }

  public async getEstimateWBSNameInputText(): Promise<string> {
    EstimateWBSGlobals.estimateWBSName = await this.estimateWBSNameInputField.getAttribute('title');
    return await EstimateWBSGlobals.estimateWBSName;
  }

  public async getEstimateWBSNameErrorString(): Promise<string> {
    return await this.estimateWBSNameFieldError.getText();
  }

  public async editEstimateWBSName(viewName: string = generateUniqueName(4)) {
    await this.clearEstimateWBSNameInputText();
    await this.estimateWBSNameInputField.sendKeys(viewName);
    await this.getEstimateWBSNameInputText();
  }

  public async clearEstimateWBSNameInputText() {
    await browser.sleep(2000);
    await this.clickEstimateWBSNameTextInputField();
    await this.getEstimateWBSNameInputText();

    for (let i = 0; i < EstimateWBSGlobals.estimateWBSName.length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }
  public async isCreateButtonEnabled(): Promise<boolean> {
    return await this.estimateWBSCreateButton.isEnabled();
  }

  public async isCancelButtonEnabled(): Promise<boolean> {
    return await this.estimateWBSCreationCancelButton.isEnabled();
  }

  public async getEstimateWBSHierarchyLevels(): Promise<number> {
    const result = await this.estimateWBSHierarchyLevelsInput.getAttribute('title');
    return (EstimateWBSGlobals.estimateWBSHierarchyLevels = await Number.parseInt(result, 10));
  }

  public async clickPlusSpinner() {
    await this.estimateWBSPlusSpinner.click();
  }

  public async clickMinusSpinner() {
    await this.estimateWBSMinusSpinner.click();
  }

  public async incrementEstimateWBSHierarchyLevelsFrom1To7() {
    for (let i = 1; i < 7; i++) {
      await this.getEstimateWBSHierarchyLevels();
      await this.clickPlusSpinner();
      await waitForExpectedConditionsUsingAndOperator(
        this.estimateWBSHierarchyLevelsInput,
        (EstimateWBSGlobals.estimateWBSHierarchyLevels + 1).toString(),
        this.estimateWBSLevelNameTextInput.get(i),
        'Level ' + (EstimateWBSGlobals.estimateWBSHierarchyLevels + 1).toString()
      );
    }
  }

  public async decrementEstimateWBSHierarchyLevelsFrom7to1() {
    for (let i = 7; i > 1; i--) {
      await this.getEstimateWBSHierarchyLevels();
      await this.clickMinusSpinner();
      await waitForExpectedConditionsUsingAndOperator(
        this.estimateWBSHierarchyLevelsInput,
        (EstimateWBSGlobals.estimateWBSHierarchyLevels - 1).toString(),
        this.estimateWBSLevelNameTextInput.last(),
        'Level ' + (EstimateWBSGlobals.estimateWBSHierarchyLevels - 1).toString()
      );
    }
  }

  public async getExistingEstimateWBSLevelNamesList(): Promise<any> {
    EstimateWBSGlobals.estimateWBSLevelNames = await new Array();
    await this.estimateWBSLevelNameTextInput.each(async estimateWbsLevelName => {
      await browser.executeScript(
        'var len = document.getElementsByTagName("input").length-1; var ele = document.getElementsByTagName("input")[len]; ele.scrollIntoView();'
      );
      await estimateWbsLevelName.getAttribute('title').then(async levelName => {
        await EstimateWBSGlobals.estimateWBSLevelNames.push(levelName);
      });
    });
    return await EstimateWBSGlobals.estimateWBSLevelNames;
  }

  public async isEstimateWBSHierarchyLevelsSpinnerBorderBottomBlue(): Promise<boolean> {
    const result = await this.estimateWBSHierarchyLevelsInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSHierarchyLevelsSpinnerBorderBottomRed(): Promise<boolean> {
    const result = await this.estimateWBSHierarchyLevelsInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSHierarchyLevelsSpinnerBorderBottomWhite(): Promise<boolean> {
    const result = await this.estimateWBSHierarchyLevelsInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getEstimateWBSHierarchyLevelsSpinnerControlErrorString(): Promise<string> {
    return await this.estimateWBSHierarchyLevelsInputError.getText();
  }

  public async clickEstimateWBSHierarchyLevelsTextInputArea() {
    await this.estimateWBSHierarchyLevelsInput.click();
  }

  public async getEstimateWBSLevelNamesTextInputFieldsCount(): Promise<number> {
    return await this.estimateWBSLevelNameTextInput.count();
  }

  public async clearEstimateWBSHierarchyLevels() {
    await this.clickEstimateWBSHierarchyLevelsTextInputArea();
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.BACK_SPACE);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.DELETE);
  }

  public async editEstimateWBSHierarchyLevels(userInput: number) {
    await this.getEstimateWBSHierarchyLevels();
    await this.clickEstimateWBSHierarchyLevelsTextInputArea();
    await this.clearEstimateWBSHierarchyLevels();
    await this.estimateWBSHierarchyLevelsInput.sendKeys(userInput);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
    await browser.sleep(2000);

    if (userInput > 7) {
      await waitForTextToBePresentInElement(
        this.estimateWBSHierarchyLevelsInput,
        EstimateWBSGlobals.estimateWBSHierarchyLevels
      );
    } else if (userInput === 0) {
      await waitForTextToBePresentInElement(
        this.estimateWBSHierarchyLevelsInput,
        EstimateWBSGlobals.estimateWBSHierarchyLevels
      );
    } else {
      await waitForTextToBePresentInElement(this.estimateWBSHierarchyLevelsInput, userInput);
    }

    await this.getEstimateWBSHierarchyLevels();
  }

  public async editEstimateWBSLevelNameTextInputField(indexNumber: number, value: string) {
    await this.enterEstimateWBSLevelNameValue(indexNumber, value);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  }

  public async enterEstimateWBSLevelNameValue(indexNumber: number, value: string) {
    await this.clearEstimateWBSLevelNameTextInputField(indexNumber);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(value);
  }

  public async clickEstimateWBSLevelNameTextInputField(indexNumber: number) {
    await this.estimateWBSLevelNameTextInput.get(indexNumber).click();
  }

  public async clearEstimateWBSLevelNameTextInputField(indexNumber: number) {
    await browser.sleep(1000);
    await this.clickEstimateWBSLevelNameTextInputField(indexNumber);
    await this.getExistingEstimateWBSLevelNamesList();

    for (let i = 0; i < EstimateWBSGlobals.estimateWBSLevelNames[indexNumber].length; i++) {
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.BACK_SPACE);
      await browser.driver
        .switchTo()
        .activeElement()
        .sendKeys(protractor.Key.DELETE);
    }
  }

  public async isEstimateWBSLevelNameTextInputFieldBorderBottomBlue(indexNumber: number): Promise<boolean> {
    const result = await this.estimateWBSLevelNameTextInputBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSLevelNameTextInputFieldBorderBottomRed(indexNumber: number): Promise<boolean> {
    const result = await this.estimateWBSLevelNameTextInputBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isEstimateWBSLevelNameTextInputFieldBorderBottomWhite(indexNumber: number): Promise<boolean> {
    const result = await this.estimateWBSLevelNameTextInputBar.get(indexNumber).getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.whiteBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.whiteBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async getEstimateWBSLevelNameErrorString(indexNumber: number): Promise<string> {
    return await this.estimateWBSLevelNameError.get(indexNumber).getText();
  }

  public async getEstimateWBSLevelNameDuplicateErrorsCount(): Promise<number> {
    return await this.estimateWBSLevelNameInfoIcon.count();
  }

  public async addALevel() {
    await this.getEstimateWBSHierarchyLevels();
    await this.clickPlusSpinner();
    await waitForExpectedConditionsUsingAndOperator(
      this.estimateWBSHierarchyLevelsInput,
      (EstimateWBSGlobals.estimateWBSHierarchyLevels + 1).toString(),
      this.estimateWBSLevelNameTextInput.get(EstimateWBSGlobals.estimateWBSHierarchyLevels),
      'Level ' + (EstimateWBSGlobals.estimateWBSHierarchyLevels + 1).toString()
    );
  }

  public async subtractALevel(lastAvailablewbsLevelNameTextInputValue: string) {
    await this.getEstimateWBSHierarchyLevels();
    await this.clickMinusSpinner();
    await waitForExpectedConditionsUsingAndOperator(
      this.estimateWBSHierarchyLevelsInput,
      (EstimateWBSGlobals.estimateWBSHierarchyLevels - 1).toString(),
      this.estimateWBSLevelNameTextInput.last(),
      lastAvailablewbsLevelNameTextInputValue
    );
  }

  public async clickEstimateWBSCreationCancelButton() {
    await this.estimateWBSCreationCancelButton.click();
  }

  public async getListOfEstimateWBSes(): Promise<string[]> {
    EstimateWBSGlobals.listOfEstimateWBSNames = await [];
    await this.estimateWBSNameList.each(async est => {
      const estimateWBSName = await est.getText();
      await EstimateWBSGlobals.listOfEstimateWBSNames.push(estimateWBSName);
    });
    return await EstimateWBSGlobals.listOfEstimateWBSNames;
  }

  public async clickEstimateWBSMoreButton(indexNumber: number) {
    try {
      const result = await this.estimateWBSMoreButton.get(indexNumber).isDisplayed();
      if (result === true) {
        await this.estimateWBSMoreButton.get(indexNumber).click();
      }
    } catch (error) {}
  }

  public async clickEstimateWBSMoreDeleteOption(indexNumber: number) {
    try {
      const result = await this.estimateWBSMoreDelete.get(indexNumber).isDisplayed();
      if (result === true) {
        await this.estimateWBSMoreDelete.get(indexNumber).click();
      }
    } catch (error) {}
  }

  public async clickEstimateWBSDeleteConfModalOkButton() {
    await this.estimateWBSDeleteConfModalOkButton.click();
    await waitForTextToBePresentInElement(
      this.estimateWBSSnackbar,
      jsonEstimateGridData.snackbarText.deleteEstimateWBS
    );
    await browser.sleep(4000);
  }

  public async clickEstimateWBSDeleteConfModalCancelButton() {
    await this.estimateWBSDeleteConfModalCancelButton.click();
  }

  public async getMoreMenuOptions(indexNumber: number): Promise<string> {
    await this.clickEstimateWBSMoreButton(indexNumber);
    return await this.estimateWBSMoreButtonList.get(indexNumber).getText();
  }

  public async clickEstimateWBSByIndex(indexNumber: number) {
    await this.estimateWBSNameList.get(indexNumber).click();
    await browserWaitUntilVisibilityOf(EstimateWBSGlobals.estimateBreadcrumb, EstimateRightPanelPage.timeout);
  }

  public async clickEstimateWBSByName(estWBSName: string) {
    const estWBS = element(by.xpath("col pl-3 wbs-type-name text-truncate'][contains(text(), '" + estWBSName + "')]"));
    await estWBS.click();
  }

  public async isEstimateWBSDeleteConfModalDisplayed(): Promise<boolean> {
    return await this.estimateWBSDeleteConfModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getConfirmDeleteEstimateWBSModalTitle(): Promise<string> {
    return await this.estimateWBSDeleteConfModalTitle.getText();
  }

  public async getConfirmDeleteEstimateWBSDialogDescription(): Promise<string> {
    return await this.estimateWBSDeleteConfModalDescription.getText();
  }

  public async deleteExistingEstimateWBS(indexNumber: number) {
    await this.clickEstimateWBSMoreButton(indexNumber);
    await this.clickEstimateWBSMoreDeleteOption(indexNumber);
    await this.clickEstimateWBSDeleteConfModalOkButton();
  }

  public async getSnackBarText() {
    return await this.estimateWBSSnackbar.getText();
  }

  public async getNewlyCreatedEstimateWBSNameFromEstWBSPanel(): Promise<string> {
    return await this.estimateWBSNameList.last().getText();
  }
}
