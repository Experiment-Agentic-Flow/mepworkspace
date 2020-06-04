import { browser, by, element } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';

export class EstimatesPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  CreateYourFirstEstimateButton = element(by.id('btnCreateEstimate'));
  CreateEstimateButton = element(by.id('estimate-create-button'));
  FilterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
  ElipsisIcon = element.all(by.id('dropdownMenuLink'));
  DeleteButton = element.all(by.id('deleteEstimateKebabMenu'));
  AreYouSureDeleteButton = element(by.css('.dx-popup-normal'))
    .element(by.css('.dx-popup-bottom'))
    .element(by.css('.modal-delete-button'));
  EditButton = element(by.css('[data-test="estimate-edit"]'));

  AllDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
  AcceptEULAButton = element(by.css('[aria-label="Accept"]'));

  public async ClickCreateEstimateButton() {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.CreateEstimateButton);
    await this.CreateEstimateButton.click();
  }

  public async ClickCreateYourFirstEstimateButton() {
    await this.EventHandler.Click(this.CreateYourFirstEstimateButton);
  }

  public async EnterValueInFilterEstimatesTextbox(value) {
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

  public async ClickAcceptEULA(timeout = 8000) {
    await this.BrowserWaitHelper.BrowserWaitUntilPresenceOf(this.AcceptEULAButton);
    await this.AcceptEULAButton.click();
    await browser.sleep(timeout);
  }

  public async ReturnAllDrawingNames() {
    return await this.AllDrawingNames;
  }
} // end AllEstimatesPage
