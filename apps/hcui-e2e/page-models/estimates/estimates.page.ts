import { browser, by, element, ElementFinder } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';
import { CreateEstimatePage } from './create-estimate.page';

export class EstimatesPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  AllDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
  // AreYouSureDeleteButton = element(by.css('.dx-popup-normal'))
  //   .element(by.css('.dx-popup-bottom'))
  //   .element(by.css('.modal-delete-button'));
  CreateEstimateButton = element(by.id('estimate-create-button'));
  CreateYourFirstEstimateButton = element(by.id('btnCreateEstimate'));
  DeleteButton = element.all(by.id('deleteEstimateKebabMenu'));
  EditButton = element(by.css('[data-test="estimate-edit"]'));
  ElipsisIcon = element.all(by.id('dropdownMenuLink'));
  EstimateName = element(by.id('estimate-name-header'));//.element(by.css('[data-test="selected-estimate-name"]'));
  FilterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
  createEstimateTrimbleButton = element(by.id('main-content')).element(by.css('trimble-button[class="btn btn-primary"]'));
  EstimateTitle = element(by.id('title'));
  AreYouSureDeleteButton = element(by.css(".modal-delete-button > .dx-button-content"))
  getEstimateCardElement(estimateName): ElementFinder { return browser.element(by.css('[data-test="estimate-name:' + estimateName + '"]')); }
  
  public async ClickCreateEstimateButton() {
    await this.EventHandler.Click(this.CreateEstimateButton);
  }

  public async ClickCreateYourFirstEstimateButton() {
    await this.EventHandler.Click(this.CreateYourFirstEstimateButton);
  }

  public async CountOfElipsisIcon() {
    return await this.EventHandler.CountOfElements(this.ElipsisIcon);
  }

  public async EnterValueInFilterEstimatesTextbox(value: string) {
    await this.EventHandler.Click(this.FilterEstimatesTextbox);
    await this.EventHandler.SendKeys(value);
  }

  public async ClickElipsisIcon() {
    await this.EventHandler.Click(this.ElipsisIcon, 0);
  }

  public async ClickDeleteButton() {
    await this.EventHandler.Click(this.DeleteButton, 0);
  }

  public async ClickAreYouSureDeleteButton() {
    await browser.sleep(1000);
    await this.EventHandler.MouseMove(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
    await this.EventHandler.Click(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
  }

  public async IsCreateYourFirstEstimateButtonDisplayed() {
    return await this.CreateYourFirstEstimateButton.isDisplayed().then(
      () => {
        return true;
      },
      () => {
        return false;
      }
    );
  }

  public async ReturnCountOfAllDrawingNames() {
    await this.BrowserWaitHelper.BrowserWaitUntilInvisibilityOf(this.AllDrawingNames);
    return await this.AllDrawingNames.count();
  }

  public async ClickEditButton() {
    await this.EventHandler.Click(this.EditButton);
  }

  public async ReturnAllDrawingNames() {
    return await this.AllDrawingNames;
  }

  async getButtonText(): Promise<string> {
    await new BrowserWaitHelper().BrowserWaitForElementToBeClickable(this.createEstimateTrimbleButton, 1500);
    return await this.createEstimateTrimbleButton.getText();
  }

  async clickOnEstimate(estimateName): Promise<void> {
    await this.EventHandler.Click(this.getEstimateCardElement(estimateName));
  }

  public async GetEstimateNameText() {
    return await this.EventHandler.GetElementText(this.EstimateName);
  }

  public async GetEstimateTitleText() {
    return await this.EventHandler.GetElementText(this.EstimateTitle);
  }
} // end AllEstimatesPage
