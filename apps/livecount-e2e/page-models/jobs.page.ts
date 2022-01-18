import { by, browser, element } from 'protractor/built';
import { EventHandler } from '../../hcui-e2e/common/handlers/event-handler';

export class JobsPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  EventHandler: EventHandler;

  //element locators
  CreateJobButton = element(by.id('createEstimate'));
  DeleteJobButton = element(by.id('deleteButton'));
  JobNameTextbox = element(by.css('[name="estimateName"]'));
  MeasurementUnitsRadioButtons = element.all(by.css('.theme-radio-label'));
  CreateJobButtonModal = element(by.id('btnCreateNewEstimate'));
  //JobRow = element.all(by.css('[class="dx-row dx-data-row dx-column-lines"]')).get(0);
  JobRow = element.all(by.css('[class="dx-row dx-data-row dx-column-lines"]'))
  AreYouSureDeleteButton = element(by.id('modalSubmit'));
  JobNameSearchField = element(by.css('[class="dx-texteditor-input"]'));

  public async ClickCreateJobButton() {
    await this.EventHandler.Click(this.CreateJobButton);
  }

  public async EnterValueInJobNameTextbox(estimateName: string, isClear?: boolean) {
    await browser.sleep(1000);
    await this.EventHandler.Click(this.JobNameTextbox);
    if (isClear) {
      await this.EventHandler.ClearAndClick(this.JobNameTextbox);
    }
    await this.EventHandler.SendKeys(estimateName);
    await browser.sleep(500);
  }

  public async SelectMeasurementUnitsRadioButton(measurementUnits: string) {
    await this.EventHandler.SelectValueFromElement(this.MeasurementUnitsRadioButtons, measurementUnits);
  }

  public async ClickCreateJobButtonModal(): Promise<any> {
    await this.EventHandler.Click(this.CreateJobButtonModal);
  }

  public async ClickJobRow() {
    await this.EventHandler.Click(this.JobRow, 0);
  }

  public async DoubleClickJobRow() {
    await this.EventHandler.DoubleClick(this.JobRow.get(0));
  }

  public async CountOfJobs() {
    return await this.EventHandler.CountOfElements(this.JobRow);
  }

  public async ClickDeleteJobButton() {
    await this.EventHandler.Click(this.DeleteJobButton);
  }

  public async ClickAreYouSureDeleteButton() {
    await browser.sleep(1000);
    await this.EventHandler.MouseMove(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
    await this.EventHandler.Click(this.AreYouSureDeleteButton);
    await browser.sleep(1000);
  };

  public async ClickJobNameSearchField() {
    await this.EventHandler.Click(this.JobNameSearchField);
  }

  public async SendKeysJobNameSearchField(jobName) {
    await this.EventHandler.sendKeys(jobName, this.JobNameSearchField);
  }

} // end JobsPage
