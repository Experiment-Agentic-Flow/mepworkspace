import { by, element } from 'protractor/built';
import { BrowserWaitHelper } from '../../../../common/helpers/common/browser-wait.helper';

export var _browserWaitHelper: BrowserWaitHelper = new BrowserWaitHelper();
export var _timeout = 60000;

export class IndirectLaborPage {
  // Description
  GeneralFormenDescription = element(by.css('[aria-rowindex="1"]')).element(by.css('[data-test-field="description"]'));
  ProjectManagerDescription = element(by.css('[aria-rowindex="2"]')).element(by.css('[data-test-field="description"]'));
  EstimatorDescription = element(by.css('[aria-rowindex="3"]'))
    .element(by.css('[aria-colindex="1"]'))
    .element(by.css('[data-test-field="description"]'));
  EstimatorDescription2 = element(by.css('[aria-rowindex="3"]'))
    .element(by.css('[aria-colindex="1"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  NewAddIndirectLaborDescription = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="1"]'))
    .element(by.css('[data-test-field="description"]'));
  NewAddIndirectLaborDescription2 = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="1"]'))
    .element(by.css('[class="dx-texteditor-input"]'));

  // Buttons
  AddIndirectLaborButton = element(by.id('btnAddLabor'));
  DeleteEstimatorTrashCan = element.all(by.id('deleteIndirectLaborImage')).get(2);

  // space off to the right of grid
  SpaceOffToTheRightOfGrid = element(by.css('[class="col py-2"]'));

  // Hours
  GeneralForemanHours = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[data-test-field="hours"]'));
  GeneralForemanHours2 = element(by.css('[aria-rowindex="1"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  ProjectManagerHours = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[data-test-field="hours"]'));
  ProjectManagerHours2 = element(by.css('[aria-rowindex="2"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[class="dx-texteditor-input"]'));
  EstimatorHours = element(by.css('[aria-rowindex="3"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[data-test-field="hours"]'));
  EstimatorHours2 = element(by.css('[aria-rowindex="3"]'))
    .element(by.css('[aria-colindex="2"]'))
    .element(by.css('[class="dx-texteditor-input"]'));

  // Totals
  TotalIndirectLaborHours = element(by.css('[class="closeout-footer-hours"]')).element(
    by.css('[class="closeout-footer-value"]')
  );

  public async ReturnGeneralFormenDescription(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.GeneralFormenDescription);
    return await this.GeneralFormenDescription.getText();
  }

  public async ReturnProjectManagerDescription(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ProjectManagerDescription);
    return await this.ProjectManagerDescription.getText();
  }

  public async ReturnEstimatorDescription(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EstimatorDescription);
    return await this.EstimatorDescription.getText();
  }

  public async ClickAddIndirectLaborButton(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.AddIndirectLaborButton);
    await this.AddIndirectLaborButton.click();
  }

  public async ClickSpaceOffToTheRightOfGrid(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.SpaceOffToTheRightOfGrid);
    await this.SpaceOffToTheRightOfGrid.click();
  }

  public async ReturnNewAddIndirectLaborDescription(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.NewAddIndirectLaborDescription);
    return await this.NewAddIndirectLaborDescription.getText();
  }

  public async ClickDeleteEstimatorTrashCan(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.DeleteEstimatorTrashCan);
    await this.DeleteEstimatorTrashCan.click();
  }

  public async ReturnIsEstimatorDescriptionPresent(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilInvisibilityOf(this.EstimatorDescription);
    return await this.EstimatorDescription.isPresent();
  }

  public async EnterValueInEstimatorDescription(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EstimatorDescription);
    await this.EstimatorDescription.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EstimatorDescription2);
    await this.EstimatorDescription2.clear();
    await this.EstimatorDescription2.sendKeys(value);
  }

  public async EnterValueInGeneralForemanHours(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.GeneralForemanHours);
    await this.GeneralForemanHours.click();
    await this.ClickSpaceOffToTheRightOfGrid();
    await this.GeneralForemanHours.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.GeneralForemanHours2);
    await this.GeneralForemanHours2.sendKeys(value);
  }

  public async EnterValueInProjectManagerHours(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ProjectManagerHours);
    await this.ProjectManagerHours.click();
    await this.ClickSpaceOffToTheRightOfGrid();
    await this.ProjectManagerHours.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.ProjectManagerHours2);
    await this.ProjectManagerHours2.sendKeys(value);
  }

  public async EnterValueInEstimatorHours(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EstimatorHours);
    await this.EstimatorHours.click();
    await this.ClickSpaceOffToTheRightOfGrid();
    await this.EstimatorHours.click();
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.EstimatorHours2);
    await this.EstimatorHours2.sendKeys(value);
  }

  public async ReturnTotalIndirectLaborHours(): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.TotalIndirectLaborHours);
    return await this.TotalIndirectLaborHours.getText();
  }

  public async EnterValueInNewAddIndirectLaborDescription(value): Promise<any> {
    await _browserWaitHelper.BrowserWaitUntilPresenceOf(this.NewAddIndirectLaborDescription2);
    this.NewAddIndirectLaborDescription2.click();
    this.NewAddIndirectLaborDescription2.sendKeys(value);
  }
} // end CloseoutIndirectLaborPage
