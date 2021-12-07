import { browser, by, element, protractor } from 'protractor/built';
import { EventHandler } from '../../../../common/handlers/event-handler';
import * as DrawingBreakdownResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/drawing-breakdown/drawing-breakdown.resources';
import * as SystemBreakdownResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/system-breakdown/system-breakdown.resources';
import { CommonGridsPage } from '../../../common/common-grids.page';
import { DrawingBreakdownUSElectricalGridColumns } from './drawing-breakdown-grid-columns';
import {
  GlobalFactorCHGridColumns, GlobalFactorUKGridColumns, GlobalFactorUSElectricalGridColumns,
  GlobalFactorUSMechanicalGridColumns
} from './global-factor-grid-columns';
import {
  WBSBreakdownCHGridColumns,
  WBSBreakdownUKGridColumns,
  WBSBreakdownUSElectricalGridColumns,
  WBSBreakdownUSMechanicalGridColumns
} from './wbs-breakdown-grid-columns';

export class GlobalFactorGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns);
  }
}
export class DrawingBreakdownGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns);
  }
}
export class WBSBreakdownGrid extends CommonGridsPage {
  constructor(gridId: string, columns: {}) {
    super(gridId, columns);
  }
}
export class BreakdownFactoringPage {
  constructor() {
    this.EventHandler = new EventHandler();
  }

  get globalFactorGrid(): GlobalFactorGrid {
    return new GlobalFactorGrid('gridContainerGlobalFactor', GlobalFactorUSElectricalGridColumns);
  }

  get globalFactorGridUSMech(): GlobalFactorGrid {
    return new GlobalFactorGrid('gridContainerGlobalFactor', GlobalFactorUSMechanicalGridColumns);
  }

  get globalFactorGridUK(): GlobalFactorGrid {
    return new GlobalFactorGrid('gridContainerGlobalFactor', GlobalFactorUKGridColumns);
  }

  get globalFactorGridCH(): GlobalFactorGrid {
    return new GlobalFactorGrid('gridContainerGlobalFactor', GlobalFactorCHGridColumns);
  }

  get drawingBreakdownGrid(): DrawingBreakdownGrid {
    return new DrawingBreakdownGrid('gridDrawingBreakdown', DrawingBreakdownUSElectricalGridColumns);
  }

  get wbsBreakdownGridCH(): WBSBreakdownGrid {
    return new WBSBreakdownGrid('gridContainerSystemBreakdown', WBSBreakdownCHGridColumns);
  }

  get wbsBreakdownGridUK(): WBSBreakdownGrid {
    return new WBSBreakdownGrid('gridContainerSystemBreakdown', WBSBreakdownUKGridColumns);
  }

  get wbsBreakdownGridUSElectrical(): WBSBreakdownGrid {
    return new WBSBreakdownGrid('gridContainerSystemBreakdown', WBSBreakdownUSElectricalGridColumns);
  }

  get wbsBreakdownGridUSMechanical(): WBSBreakdownGrid {
    return new WBSBreakdownGrid('gridContainerSystemBreakdown', WBSBreakdownUSMechanicalGridColumns);
  }

  EventHandler: EventHandler;

  // Closeout footer
  TotalLaborFactorInCloseoutFooter = element.all(by.css('[class="closeout-footer-value"]')).get(1);
  TotalLaborHoursInCloseoutFooter = element.all(by.css('[class="closeout-footer-value"]')).get(2);
  UnfactoredLaborHoursInCloseoutFooter = element.all(by.css('[class="closeout-footer-value"]')).get(0);

  // Defining Breakdowns section
  AddABreakdownButton = element(by.id('btnAddBreakdown'));
  BreakdownDropdown = element(
    by.css('[class="dx-button-normal dx-button-mode-contained dx-widget dx-dropdowneditor-button"]')
  );
  DrawingBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]'));
  SystemBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(0);
  WBSBreakdown = element.all(by.css('[class="dx-item-content dx-list-item-content"]')).get(1);

  // Drawing or System Breakdown section
  DrawingBreakdownText = element(by.css('[class="drawing-breakdown"]')).element(by.tagName('h4'));
  DrawingOrSystemAdjHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="4"]'));
  DrawingOrSystemFactorTextbox = element.all(by.css('[data-test-field="factor"]')).get(0);
  DrawingOrSystemGlobalAdjHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="5"]'));
  DrawingOrSystemInitialHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="2"]'));
  DrawingOrSystemTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="1"]'));
  SystemBreakdownText = element(by.css('[class="system-breakdown"]')).element(by.tagName('h4'));
  TotalDrawingOrSystemHoursTextbox = element
    .all(by.css('[class="dx-row dx-data-row dx-row-lines dx-column-lines"]'))
    .get(1)
    .element(by.css('[aria-colindex="6"]'));
  WBSBreakdownText = element(by.css('[class="wbs-breakdown"]')).element(by.tagName('h4'));

  // Footer
  ProjectTotalInFooter = element.all(by.css('[class="total-value"]')).get(1);
  TotalLaborHoursInFooter = element.all(by.css('[class="total-value"]')).get(0);

  // Global Factor section
  GlobalAdjHoursTextbox = element.all(by.css('[data-test-field="globalAdjHoursDisplay"]')).get(0);
  GlobalFactorTextbox = element(by.css('[data-test-field="globalFactor"]'));
  GlobalInitialHoursTextbox = element.all(by.css('[data-test-field="initialHours"]')).get(0);
  TotalGlobalHoursTextbox = element(by.css('[data-test-field="totalGlobalHours"]'));

  public async ClickAddABreakdownButton() {
    await this.EventHandler.Click(this.AddABreakdownButton);
  }

  public async ReturnDrawingOrSystemAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemAdjHoursTextbox);
  }

  public async ReturnDrawingOrSystemFactorTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemFactorTextbox);
  }

  public async ReturnDrawingOrSystemGlobalAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemGlobalAdjHoursTextbox);
  }

  public async ReturnDrawingOrSystemInitialHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemInitialHoursTextbox);
  }

  public async ReturnDrawingOrSystemTextboxValue() {
    return await this.EventHandler.GetElementText(this.DrawingOrSystemTextbox);
  }

  public async ReturnGlobalAdjHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalAdjHoursTextbox);
  }

  public async ReturnGlobalFactorTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalFactorTextbox);
  }

  public async ReturnGlobalInitialHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.GlobalInitialHoursTextbox);
  }

  public async ReturnDrawingOrSystemBreakdownTextValue(drawingOrSystemBreakdownText) {
    if (drawingOrSystemBreakdownText === DrawingBreakdownResources.DrawingBreakdownText) {
      return await this.EventHandler.GetElementText(this.DrawingBreakdownText);
    } else if (drawingOrSystemBreakdownText === SystemBreakdownResources.SystemBreakdownText) {
      return await this.EventHandler.GetElementText(this.SystemBreakdownText);
    } else if (drawingOrSystemBreakdownText === 'WBS') {
      return await this.EventHandler.GetElementText(this.WBSBreakdownText);
    }
  }

  public async ReturnProjectTotalInFooterValue() {
    return await this.EventHandler.GetElementText(this.ProjectTotalInFooter);
  }

  public async ClickProjectTotalInFooter() {
    await this.EventHandler.Click(this.ProjectTotalInFooter);
  }

  public async ReturnTotalDrawingOrSystemHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.TotalDrawingOrSystemHoursTextbox);
  }

  public async ReturnTotalGlobalHoursTextboxValue() {
    return await this.EventHandler.GetElementText(this.TotalGlobalHoursTextbox);
  }

  public async ReturnTotalLaborFactorInCloseoutFooterValue() {
    return await this.EventHandler.GetElementText(this.TotalLaborFactorInCloseoutFooter);
  }

  public async ReturnTotalLaborHoursInCloseoutFooterValue() {
    return await this.EventHandler.GetElementText(this.TotalLaborHoursInCloseoutFooter);
  }

  public async ReturnTotalLaborHoursInFooterValue() {
    return await this.EventHandler.GetElementText(this.TotalLaborHoursInFooter);
  }

  public async ReturnUnfactoredLaborHoursInCloseoutFooterValue() {
    return await this.EventHandler.GetElementText(this.UnfactoredLaborHoursInCloseoutFooter);
  }

  public async SelectDrawingFromBreakdownDropdown() {
    await this.EventHandler.Click(this.BreakdownDropdown);
    await browser.sleep(500);
    await this.EventHandler.Click(this.DrawingBreakdown, 0);
    await browser.sleep(500);
  }

  public async SelectSystemFromBreakdownDropdown() {
    await this.EventHandler.Click(this.BreakdownDropdown);
    await this.EventHandler.Click(this.SystemBreakdown);
  }

  public async SelectWBSBreakdownFromBreakdownDropdown() {
    await this.EventHandler.Click(this.BreakdownDropdown);
    await this.EventHandler.Click(this.WBSBreakdown);
  }

  public async UpdateValueInDrawingOrSystemFactorTextbox(value) {
    await this.EventHandler.Click(this.DrawingOrSystemFactorTextbox);
    await browser.sleep(1500);
    await this.EventHandler.SendKeys(value);
    await browser.sleep(1500);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
    await browser.sleep(1500);
    await this.EventHandler.Click(this.TotalLaborHoursInFooter);
    await browser.sleep(1500);
  }

  public async UpdateValueInGlobalFactorTextbox(value) {
    await this.EventHandler.Click(this.GlobalFactorTextbox);
    await browser.sleep(1500);
    await this.EventHandler.SendKeys(value);
    await browser.sleep(1500);
    await this.EventHandler.SendKeys(protractor.Key.TAB);
    await browser.sleep(1500);
    await this.EventHandler.Click(this.TotalLaborHoursInFooter);
    await browser.sleep(1500);
  }
} // end CloseoutBreakdownFactoringPage
