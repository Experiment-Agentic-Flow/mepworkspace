import { element, by, browser, protractor } from "protractor";
import { browserWaitUntilVisibilityOf } from "../../../../../common_e2e_files/utils/browser-wait-helper.util";
import { SortTableUtil } from "../../common/utils/sort-table-helper.util";

const jsonCommon = require('../../common/testData/data.json');
const sortTableUtil = new SortTableUtil();

export class EstimateLandingPage {
  static timeout = 30000;

  pageTitle = element(by.css("div[id='title-header-text'] span"));
  createEstimateButton = element(by.id("add-estimate"));
  columnHeaders = element.all(by.className("column-header-cell centerVertical"));
  estimateList = element.all(by.id("estimate-row"));
  estimateMoreButton = element.all(by.id("Button"));
  estimateMoreDelete = element.all(by.id("bsdropdown-noroute-item-Delete"));
  estDeleteConfModalDeleteButton = element(by.id("ok-bs-confirmButton"));
  estDeleteConfModalCancelButton = element(by.id("cancel-bs-confirmButton"));
  estSnackbar = element(by.id("snackbar-text"));
  estSnackbarUndo = element(by.id("snackbar-btn-txt"));
  estNames = element.all(by.id("estimate-name"));
  estOwner = element.all(by.id("estimate-owner"));
  estLastModified = element.all(by.id("last-modified-estimate"));
  estDeleteConfModal = element(by.id("dialog-bs-confirm"));
  cantDeleteESTModalTitle = element(by.id("title-bs-confirm"));
  estDeleteConfModalDescription = element(by.id("paragraphs-bs-confirm"));
  estTypeDeleteLabel = element(by.id("label-bs-confirm"));
  estTypeDeleteTextInput = element(by.id("logic-bs-confirm"));
  estTypeDeleteTextInputBar = element(by.id("name-text-bs-confirm"));
  loadingSpinner = element(by.className("spinner-container"));

  public async clickEstimateMoreButton(indexNumber: number) {

    try {

      let result = await this.estimateMoreButton.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.estimateMoreButton.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };


  public async clickEstimateMoreDeleteOption(indexNumber: number) {

    try {

      let result = await this.estimateMoreDelete.get(indexNumber).isDisplayed();

      if (result === true) {
        await this.estimateMoreDelete.get(indexNumber).click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async clickEstimateDeleteConfModalDeleteButton() {
    await this.estDeleteConfModalDeleteButton.click();
    await browser.sleep(4000);
  };


  public async clickEstimateCancelConfModalDeleteButton() {

    try {

      let result = await this.estDeleteConfModal.isDisplayed();

      if (result === true) {
        await this.estDeleteConfModalCancelButton.click();
      }

    } catch (error) {

    }
    await browser.sleep(3000);
  };

  public async getEstimatesCount(): Promise<number> {
    return await this.estimateList.count();
  };


  public async clickCreateEstimateButton() {
    await browserWaitUntilVisibilityOf(this.createEstimateButton, EstimateLandingPage.timeout);
    await this.createEstimateButton.click();
    await browser.sleep(3000);
  };

  public async getNewlyCreatedEstimateNameFromEstimateLandingPage(): Promise<string> {
    return await this.estNames.first().getText();
  };

  public async getTheOwnerNameOfNewlyCreatedEstimate() {
    return await this.estOwner.first().getText();
  };

  public async getMoreMenuOptions(indexNumber: number): Promise<string> {
    await this.clickEstimateMoreButton(indexNumber);
    return await this.estimateMoreDelete.get(indexNumber).getText();
  };

  public async isEstimateDeleteConfModalDisplayed(): Promise<boolean> {
    return await this.estDeleteConfModal.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getConfirmDeleteESTModalTitle(): Promise<string> {
    return await this.cantDeleteESTModalTitle.getText();
  };

  public async getConfirmDeleteESTDialogDescription(): Promise<string> {
    return await this.estDeleteConfModalDescription.getText();
  };

  public async getTypeDeleteTextInputLabel(): Promise<string> {
    return await this.estTypeDeleteLabel.getText();
  };

  public async isTypeDeleteTextInputBorderBottomBlue(): Promise<boolean> {
    let result = await this.estTypeDeleteTextInputBar.getCssValue("border-bottom-color");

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

  public async isOkButtonOnTheConfirmDeleteESTModalEnabled(): Promise<boolean> {
    let result = await this.estDeleteConfModalDeleteButton.getCssValue("background-color");

    if (result === jsonCommon.colorCodeRgb.deleteConfirmModalOkButtonEnabled) {
      return true;
    }

    else if (result === jsonCommon.colorCodeRgba.deleteConfirmModalOkButtonEnabled) {
      return true;
    }

    else {
      return false;
    };
  };

  public async getTypeDeleteTextInputFieldValue(): Promise<string> {
    return await this.estTypeDeleteTextInput.getAttribute("title");
  };

  public async getListOfEstimates(): Promise<string[]> {
    let arr = await [];
    await this.estNames.each(async (est) => {
      let estName = await est.getText();
      await arr.push(estName);
    });
    return await arr;
  };

  public async deleteEstimateByPressingEnterKeyAfterTypingInDeleteText() {
    await browser.driver.switchTo().activeElement().sendKeys(jsonCommon.textInput.delete);
    await browser.driver.switchTo().activeElement().sendKeys(protractor.Key.ENTER);
    await browser.sleep(4000);
  };

  public async sortEstimatesListBasedOnEstimateName(sortOrder?: string) {
    await sortTableUtil.sortTable(this.estNames, this.columnHeaders.get(0), sortOrder);
  };

  public async sortEstimatesListBasedOnOwnerName(sortOrder?: string) {
    await sortTableUtil.sortTable(this.estOwner, this.columnHeaders.get(1), sortOrder);
  };

  public async sortEstimatesListBasedOnLastModified(sortOrder?: string) {
    await sortTableUtil.sortTable(this.estLastModified, this.columnHeaders.get(2), sortOrder);
  };

  public async getLastModifiedListDefaultOrder() {
    await sortTableUtil.getDefaultOrder(this.estLastModified);
  };

  public async isCreateEstimateButtonDisplayed(): Promise<boolean> {
    return await this.createEstimateButton.isDisplayed().then(() => {
      return true;
    }, () => {
      return false;
    });
  };

  public async getSnackBarText() {
    return await this.estSnackbar.getText();
  };

  public async clickUndo() {
    await this.estSnackbarUndo.click();
    await browser.sleep(3000);
  }

};