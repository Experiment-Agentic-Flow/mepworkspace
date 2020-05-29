import { by, element, browser } from 'protractor/built';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';
import { SelectableItem } from '../../../../libs/teklamep/elementselector/util/src/lib/selectable-item';
import { EventHandler } from '../../common/event-handler';
import { DateTime } from '@grapecity/wijmo';
import { protractor } from 'protractor/built/ptor';
import { time } from 'jasmine-marbles';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _eventHandler: EventHandler = new EventHandler();
export var _timeout = 60000;

export class EstimatesPage {
  CreateYourFirstEstimateButton = element(by.id('btnCreateEstimate'));
  CreateEstimateButton = element(by.id('estimate-create-button'));
  FilterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
  ElipsisIcon = element.all(by.id('dropdownMenuLink'));
  DeleteButton = element.all(by.id('deleteEstimateKebabMenu'));

  // AreYouSureDeleteButton = element(by.css('[aria-label="Cancel"]'));
  // DeleteEstimatePopUp = browser.element(by.css('.dx-popup-normal'));
  // AreYouSureDeleteButton = this.DeleteEstimatePopUp.element(by.cssContainingText('span.dx-button-text', 'Delete'));
  AreYouSureDeleteButton = element(by.css('.dx-popup-normal'))
    .element(by.css('.dx-popup-bottom'))
    .element(by.css('.modal-delete-button'));




  AllDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
  EditButton = element(by.css('[data-test="estimate-edit"]'));
  AcceptEULAButton = element(by.css('[aria-label="Accept"]'));

  public async ClickCreateEstimateButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.CreateEstimateButton);
    await this.CreateEstimateButton.click();
  }

  public async ClickCreateYourFirstEstimateButton(): Promise<any> {
    await _eventHandler.Click(this.CreateYourFirstEstimateButton);
  }

  public async EnterValueInFilterEstimatesTextbox(value): Promise<any> {
    await _eventHandler.Click(this.FilterEstimatesTextbox);
    await _eventHandler.SendKeys(value);
  }

  public async ClickElipsisIcon(): Promise<any> {
    await _eventHandler.Click(this.ElipsisIcon, 0);
  }

  public async ClickDeleteButton(): Promise<any> {
    await _eventHandler.Click(this.DeleteButton, 0);
  }

  public async ClickAreYouSureDeleteButton(): Promise<any> {
    await browser.sleep(1000);
    await _eventHandler.MouseMove(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
    await _eventHandler.Click(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
  }

  public async ReturnCountOfAllDrawingNames(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilInvisibilityOf(this.AllDrawingNames);
    return await this.AllDrawingNames.count();
  }

  public async ClickEditButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EditButton);
    await this.EditButton.click();
  }

  public async ClickAcceptEULA(timeout = 8000): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AcceptEULAButton);
    await this.AcceptEULAButton.click();
    await browser.sleep(timeout);
  }

  public async ReturnAllDrawingNames(): Promise<any> {
    return await this.AllDrawingNames;
  }
} // end AllEstimatesPage
