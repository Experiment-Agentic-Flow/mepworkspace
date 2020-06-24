import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class BreakdownFactoringPage {
  // text
  DefiningBreakdownsText = element(by.css('[class="breakdown-header"]'));
  SystemBreakdownText = element(by.css('[class="system-breakdown"]')).element(by.tagName('h4'));
  DrawingBreakdownText = element(by.css('[class="drawing-breakdown"]')).element(by.tagName('h4'));

  // Buttons
  AddABreakdownButton = element(by.id('btnAddBreakdown'));
  DeleteBreakdownTrashCanButton = element(by.id('deleteBreakdownImage'));
  RemoveBreakdownConfirmationButton = element(by.id('btnRemoveBreakdown'));
  SwitchBreakdownButton = element(by.id('btnSwitchBreakdown'));

  // Dropdowns
  BreakdownDropdown = element(by.css('[aria-label="Select"]'));

  // Breakdown list
  SystemBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
  DrawingBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);

  // Global Factor section
  GlobalFactorTextBox = element(by.css('[data-test-field="globalFactor"]'));
  GlobalFactorTextBox2 = element(by.css('[class="dx-texteditor-container"]'))
    .element(by.css('[class="dx-texteditor-input-container"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  TotalGlobalHours = element(by.css('[data-test-field="totalGlobalHours"]'));

  // Other
  OpenSpaceOnPage = element(by.css('[class="breakdown-sidebar"]'));

  public async ReturnDefiningBreakdownsText(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DefiningBreakdownsText);
    return await this.DefiningBreakdownsText.getText();
  }

  public async ClickAddABreakdownButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddABreakdownButton);
    await this.AddABreakdownButton.click();
  }

  public async ClickBreakdownDropdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.BreakdownDropdown);
    await this.BreakdownDropdown.click();
  }

  public async SelectSystemBreakdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SystemBreakdown);
    await this.SystemBreakdown.click();
  }

  public async ReturnSystemBreakdownText(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SystemBreakdownText);
    return await this.SystemBreakdownText.getText();
  }

  public async SelectDrawingBreakdown(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingBreakdown);
    await this.DrawingBreakdown.click();
  }

  public async ReturnDrawingBreakdownText(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DrawingBreakdownText);
    return await this.DrawingBreakdownText.getText();
  }

  public async ClickDeleteBreakdownTrashCanButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DeleteBreakdownTrashCanButton);
    await this.DeleteBreakdownTrashCanButton.click();
  }

  public async ClickRemoveBreakdownConfirmationButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.RemoveBreakdownConfirmationButton);
    await this.RemoveBreakdownConfirmationButton.click();
  }

  public async ReturnIsSystemBreakdownTextPresent(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilInvisibilityOf(this.SystemBreakdownText);
    return await this.SystemBreakdownText.isPresent();
  }

  public async ReturnIsDrawingBreakdownTextPresent(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilInvisibilityOf(this.DrawingBreakdownText);
    return await this.DrawingBreakdownText.isPresent();
  }

  public async EnterValueInGlobalFactorTextBox(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.GlobalFactorTextBox);
    await this.GlobalFactorTextBox.click();
    await this.GlobalFactorTextBox2.sendKeys(value);
  }

  public async ReturnTotalGlobalHours(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TotalGlobalHours);
    return await this.TotalGlobalHours.getText();
  }

  public async ClickOpenSpaceOnPage(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.OpenSpaceOnPage);
    await this.OpenSpaceOnPage.click();
  }

  public async ClickSwitchBreakdownButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SwitchBreakdownButton);
    await this.SwitchBreakdownButton.click();
  }
} // end CloseoutBreakdownFactoringPage
