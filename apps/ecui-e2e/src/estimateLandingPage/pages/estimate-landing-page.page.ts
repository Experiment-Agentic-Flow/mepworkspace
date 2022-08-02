import { element, by, browser, protractor } from 'protractor';
import {
  browserWaitUntilVisibilityOf,
  browserWaitUntilElementIsClickable
} from '../../common/utils/browser-wait-helper.util';
import { SortTableUtil } from '../../common/utils/sort-table-helper.util';
import { generateUniqueName } from '../../common/utils/name-helper.util';

const jsonCommon = require('../../common/testData/data.json');
const sortTableUtil = new SortTableUtil();

export class EstimateLandingPage {
  static timeout = 30000;

  pageTitle = element(by.css("div[id='title-header-text'] span"));
  addEstimateButton = element(by.id('add-estimate1Button'));
  createNewOption = element(by.id('bsdropdown-noroute-item-Create New'));
  createEstimateButton = element(by.id('add-estimate'));
  columnHeaders = element.all(by.className('column-header-cell centerVertical'));
  estimateList = element.all(by.id('estimate-row'));
  estimateMoreButton = element.all(by.css("button[id='Button']"));
  estimateMoreDelete = element.all(by.id('bsdropdown-noroute-item-Delete'));
  estimateMoreDuplicate = element.all(by.id('bsdropdown-noroute-item-Duplicate'));
  estDeleteConfModalDeleteButton = element(by.id('ok-bs-confirmButton'));
  estDeleteConfModalCancelButton = element(by.id('cancel-bs-confirmButton'));
  estSnackbar = element(by.id('snackbar-text'));
  estSnackbarUndo = element(by.id('snackbar-btn-txt'));
  estNames = element.all(by.id('estimate-name'));
  estOwner = element.all(by.id('estimate-owner'));
  estLastModified = element.all(by.id('last-modified-estimate'));
  estDeleteConfModal = element(by.id('dialog-bs-confirm'));
  cantDeleteESTModalTitle = element(by.id('title-bs-confirm'));
  estDeleteConfModalDescription = element(by.id('paragraphs-bs-confirm'));
  estTypeDeleteLabel = element(by.id('label-bs-confirm'));
  estTypeDeleteTextInput = element(by.id('logic-bs-confirm'));
  estTypeDeleteTextInputBar = element(by.id('name-text-bs-confirm'));
  loadingSpinner = element(by.className('spinner-container'));
  duplicateEstimateModalInputError = element.all(by.id('bs-confirmError'));

  public async clickEstimateMoreButton(indexNumber: number) {
    try {
      const result = await this.estimateMoreButton.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.estimateMoreButton.get(indexNumber).click();
      }
    } catch (error) {}
    await browser.sleep(3000);
  }

  public async clickEstimateMoreDeleteOption(indexNumber: number) {
    try {
      const result = await this.estimateMoreDelete.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.estimateMoreDelete.get(indexNumber).click();
      }
    } catch (error) {}
    await browser.sleep(3000);
  }

  public async clickEstimateMoreDuplicateOption(moreButtonIndex: number, duplicateIndex: number) {
    await this.clickEstimateMoreButton(moreButtonIndex);
    try {
      const result = await this.estimateMoreDuplicate.get(duplicateIndex).isDisplayed();

      if (result === true) {
        await this.estimateMoreDuplicate.get(duplicateIndex).click();
      }
    } catch (error) {}
  }

  public async clickDuplicateEstimateModalTextInput() {
    await this.estTypeDeleteTextInput.click();
  }

  public async clearDuplicateEstimateModalTextInput() {
    await this.clickDuplicateEstimateModalTextInput();

    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.HOME),
        protractor.Key.BACK_SPACE
      );
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(
        protractor.Key.chord(protractor.Key.SHIFT, protractor.Key.CONTROL, protractor.Key.END),
        protractor.Key.BACK_SPACE
      );
  }

  public async editEstimateNameEstDuplicateModal(name: string = generateUniqueName(4)) {
    await this.clearDuplicateEstimateModalTextInput();
    await this.enterEstimateNameEstDuplicateModal(name);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.TAB);
  }

  public async enterEstimateNameEstDuplicateModal(name: string = generateUniqueName(4)) {
    await this.clearDuplicateEstimateModalTextInput();
    await this.estTypeDeleteTextInput.sendKeys(name);
  }

  public async getDuplicateEstimateNameErrorStringFromModal(): Promise<string> {
    return await this.duplicateEstimateModalInputError.last().getText();
  }

  public async clickEstimateDeleteConfModalDeleteButton() {
    await this.estDeleteConfModalDeleteButton.click();
    await browser.sleep(4000);
  }

  public async clickEstimateCancelConfModalDeleteButton() {
    try {
      const result = await this.estDeleteConfModal.isDisplayed();

      if (result === true) {
        await this.estDeleteConfModalCancelButton.click();
      }
    } catch (error) {}
    await browser.sleep(3000);
  }

  public async getEstimatesCount(): Promise<number> {
    return await this.estimateList.count();
  }

  public async clickAddEstimateButton() {
    await browserWaitUntilElementIsClickable(this.addEstimateButton, EstimateLandingPage.timeout);
    await this.addEstimateButton.click();
  }

  public async selectCreateNewOption() {
    await this.createNewOption.click();
    await browser.sleep(3000);
  }

  public async clickCreateEstimateButton() {
    await browserWaitUntilElementIsClickable(this.createEstimateButton, EstimateLandingPage.timeout);
    await this.createEstimateButton.click();
    await browser.sleep(3000);
  }

  public async getNewlyCreatedEstimateNameFromEstimateLandingPage(): Promise<string> {
    return await this.estNames.first().getText();
  }

  public async getTheOwnerNameOfNewlyCreatedEstimate() {
    return await this.estOwner.first().getText();
  }

  public async getMoreMenuOptions(indexNumber: number): Promise<string> {
    await this.clickEstimateMoreButton(indexNumber);
    return await this.estimateMoreDelete.get(indexNumber).getText();
  }

  public async isEstimateDeleteConfModalDisplayed(): Promise<boolean> {
    return await this.estDeleteConfModal.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getConfirmDeleteESTModalTitle(): Promise<string> {
    return await this.cantDeleteESTModalTitle.getText();
  }

  public async getConfirmDeleteESTDialogDescription(): Promise<string> {
    return await this.estDeleteConfModalDescription.getText();
  }

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.estTypeDeleteLabel.getText();
  }

  public async isTypeDeleteTextInputBorderBottomBlue(): Promise<boolean> {
    const result = await this.estTypeDeleteTextInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.blueBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.blueBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isTypeDeleteTextInputBorderBottomRed(): Promise<boolean> {
    const result = await this.estTypeDeleteTextInputBar.getCssValue('border-bottom-color');

    if (result === jsonCommon.borderBottomRgb.redBorderBottom) {
      return true;
    } else if (result === jsonCommon.borderBottomRgba.redBorderBottom) {
      return true;
    } else {
      return false;
    }
  }

  public async isOkButtonOnTheConfirmDeleteESTModalEnabled(): Promise<boolean> {
    const result = await this.estDeleteConfModalDeleteButton.getCssValue('background-color');

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonEnabled) {
      return true;
    } else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonEnabled) {
      return true;
    } else {
      return false;
    }
  }

  public async isCancelButtonEnabled(): Promise<boolean> {
    return await this.estDeleteConfModalCancelButton.isEnabled();
  }

  public async getTypeDeleteTextInputFieldValue(): Promise<string> {
    return await this.estTypeDeleteTextInput.getAttribute('title');
  }

  public async getListOfEstimates(): Promise<string[]> {
    const arr = await [];
    await this.estNames.each(async est => {
      const estName = await est.getText();
      await arr.push(estName);
    });
    return await arr;
  }

  public async deleteEstimateByPressingEnterKeyAfterTypingInDeleteText() {
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(jsonCommon.textInput.delete);
    await browser.driver
      .switchTo()
      .activeElement()
      .sendKeys(protractor.Key.ENTER);
    await browser.sleep(4000);
  }

  public async clickOnTheColHeader(indexNumber: number) {
    await this.columnHeaders.get(indexNumber).click();
  }

  public async sortEstimatesListBasedOnEstimateName(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.estNames, sortOrder);
  }

  public async sortEstimatesListBasedOnOwnerName(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.estOwner, sortOrder);
  }

  public async sortEstimatesListBasedOnLastModified(sortOrder?: string) {
    await sortTableUtil.sortTheTable(this.estLastModified, sortOrder);
  }

  public async isCreateEstimateButtonDisplayed(): Promise<boolean> {
    return await this.createEstimateButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async getSnackBarText() {
    return await this.estSnackbar.getText();
  }

  public async clickUndo() {
    await this.estSnackbarUndo.click();
    await browser.sleep(3000);
  }
}
