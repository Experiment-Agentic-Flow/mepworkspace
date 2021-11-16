import { browser, by, element, ElementFinder } from 'protractor/built';
import { EventHandler } from '../../common/handlers/event-handler';
import { BrowserWaitHelper } from '../../common/helpers/common/browser-wait.helper';
import { CommonGridsPage } from '../common/common-grids.page';
import { CreateEstimatePage } from './create-estimate.page';
import { EstimatesGridCommonColumns, EstimatesGridSwissColumns, EstimatesGridUKColumns, EstimatesGridUSElectricalColumns, EstimatesGridUSMechanicalColumns } from './estimates-grid.columns';

export class EstimatesGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
      super(gridId, columns);
  }
}

export class EstimatesPage {
  constructor() {
    this.BrowserWaitHelper = new BrowserWaitHelper();
    this.EventHandler = new EventHandler();
  }

  get grid(): EstimatesGrid {
    return new EstimatesGrid('estimateGrid', EstimatesGridCommonColumns);
}

get gridSwiss(): EstimatesGrid {
    return new EstimatesGrid('estimateGrid', EstimatesGridSwissColumns);
  }

  get gridUK(): EstimatesGrid {
    return new EstimatesGrid('estimateGrid', EstimatesGridUKColumns);
  }

  get gridUSElectrical(): EstimatesGrid {
    return new EstimatesGrid('estimateGrid', EstimatesGridUSElectricalColumns);
  }

  get gridUSMechanical(): EstimatesGrid {
    return new EstimatesGrid('estimateGrid', EstimatesGridUSMechanicalColumns);
  }

  BrowserWaitHelper: BrowserWaitHelper;
  EventHandler: EventHandler;

  AllDrawingNames = element.all(by.css('[data-test="estimate-name"]'));
  AreYouSureDeleteButton = element(by.id('modalSubmit'));
  CreateEstimateButton = element(by.id('createEstimate'));
  CreateYourFirstEstimateButton = element(by.id('createEstimate'));
  DeleteButton = element(by.id('deleteButton'));
  EditButton = element(by.id('editButton'));
  EstimateRow = element.all(by.css('tr[class^="dx-row dx-data-row"]'));
  EstimateName = element(by.id('estimate-name-header'));
//  FilterEstimatesTextbox = element(by.id('estimate-filter-box')).element(by.css('[class="dx-texteditor-input"]'));
  FilterEstimatesTextbox = element(by.css('[class="dx-texteditor-input"]'));
  createEstimateTrimbleButton = element(by.id('main-content')).element(by.css('trimble-button[class="btn btn-primary"]'));
  EstimateNameHeader = element(by.css('[class="title text-truncate"]'));
  getEstimateCardElement(estimateName): ElementFinder { return browser.element(by.css('[data-test="estimate-name:' + estimateName + '"]')); }
  
  EstimateNameInRow = element.all(by.css('[data-test-field="name"]')).get(0);
  EstimateIdInRow = element.all(by.css('[data-test-field="estimateid"]')).get(0);
  StatusInRow = element.all(by.css('[data-test-field="status"]')).get(0);
  SubmitByDateInRow = element.all(by.css('[data-test-field="dueDate"]')).get(0);
  IndustryInRow = element.all(by.css('[data-test-field="industry"]')).get(0);

  public async ClickCreateEstimateButton() {
    await this.EventHandler.Click(this.CreateEstimateButton);
  }

  public async ClickCreateYourFirstEstimateButton() {
    await this.EventHandler.Click(this.CreateYourFirstEstimateButton);
  }

  public async CountOfEstimates() {
    return await this.EventHandler.CountOfElements(this.EstimateRow);
  }

  public async EnterValueInFilterEstimatesTextbox(value: string) {
    await this.EventHandler.Click(this.FilterEstimatesTextbox);
    await this.EventHandler.SendKeys(value);
  }

  public async ClickEstimateRow() {
    await this.EventHandler.Click(this.EstimateRow, 0);
  }

  public async ClickDeleteButton() {
    await this.EventHandler.Click(this.DeleteButton);
  }

  public async ClickAreYouSureDeleteButton() {
    await browser.sleep(1000);
    await this.EventHandler.MouseMove(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
    await this.EventHandler.Click(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
  }

  public async IsCreateYourFirstEstimateButtonDisplayed() {
    return await this.CreateEstimateButton.isDisplayed().then(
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




  public async GetEstimateNameInRowText() {
    return await this.EventHandler.GetElementText(this.EstimateNameInRow);
  }
  
  public async GetEstimateIdInRowText() {
    return await this.EventHandler.GetElementText(this.EstimateIdInRow);
  }

  public async GetStatusInRowText() {
    return await this.EventHandler.GetElementText(this.StatusInRow);
  }

  public async GetSubmitByDateInRowText() {
    return await this.EventHandler.GetElementText(this.SubmitByDateInRow);
  }
  
  public async GetIndustryInRowText() {
    return await this.EventHandler.GetElementText(this.IndustryInRow);
  }




  public async GetEstimateNameHeaderText() {
    return await this.EventHandler.GetElementText(this.EstimateNameHeader);
  }
} // end AllEstimatesPage
