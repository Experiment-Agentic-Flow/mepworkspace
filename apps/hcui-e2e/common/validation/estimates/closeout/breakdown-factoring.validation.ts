import * as ItemsResources from '../../../../common/resources/estimates/estimate-setup/items/item-lists.resources.json';
import { BreakdownFactoringPage } from '../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';
import * as fs from 'fs';
import { Guid } from 'guid-typescript';
import { browser } from 'protractor/built';

export class BreakdownFactoringValidation {
  constructor() {
    this.BreakdownFactoringPage = new BreakdownFactoringPage();
  }

  BreakdownFactoringPage: BreakdownFactoringPage;

  public async InitialDrawingBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.Drawing,
      ItemsResources.DrawingInitialHours,
      ItemsResources.DrawingFactor,
      ItemsResources.DrawingAdjHours,
      ItemsResources.DrawingGlobalAdjHours,
      ItemsResources.TotalDrawingHours,
      ItemsResources.DrawingBreakdownText
    );
  }

  public async InitialGlobalFactorValues() {
    await this.GlobalFactorValidation(
      ItemsResources.GlobalInitialHours,
      ItemsResources.GlobalFactor,
      ItemsResources.GlobalAdjHours,
      ItemsResources.TotalGlobalHours
    );
  }

  public async InitialSystemBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.System,
      ItemsResources.SystemInitialHours,
      ItemsResources.SystemFactor,
      ItemsResources.SystemAdjHours,
      ItemsResources.SystemGlobalAdjHours,
      ItemsResources.TotalSystemHours,
      ItemsResources.SystemBreakdownText
    );
  }

  public async UpdatedDrawingAndGlobalBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.Drawing,
      ItemsResources.DrawingInitialHours,
      ItemsResources.UpdatedDrawingFactor,
      ItemsResources.UpdatedDrawingAdjHours,
      ItemsResources.UpdatedDrawingGlobalAdjHours,
      ItemsResources.UpdatedTotalDrawingHoursWithGlobal,
      ItemsResources.DrawingBreakdownText
    );
  }

  public async UpdatedDrawingBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.Drawing,
      ItemsResources.DrawingInitialHours,
      ItemsResources.UpdatedDrawingFactor,
      ItemsResources.UpdatedDrawingAdjHours,
      ItemsResources.DrawingGlobalAdjHours,
      ItemsResources.UpdatedTotalDrawingHours,
      ItemsResources.DrawingBreakdownText
    );
  }

  public async UpdatedGlobalFactorValues() {
    await this.GlobalFactorValidation(
      ItemsResources.GlobalInitialHours,
      ItemsResources.UpdatedGlobalFactor,
      ItemsResources.UpdatedGlobalAdjHours,
      ItemsResources.UpdatedTotalGlobalHours
    );
  }

  public async UpdatedSystemAndGlobalBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.System,
      ItemsResources.SystemInitialHours,
      ItemsResources.UpdatedSystemFactor,
      ItemsResources.UpdatedSystemAdjHours,
      ItemsResources.UpdatedSystemGlobalAdjHours,
      ItemsResources.UpdatedTotalSystemHoursWithGlobal,
      ItemsResources.SystemBreakdownText
    );
  }

  public async UpdatedSystemBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.System,
      ItemsResources.SystemInitialHours,
      ItemsResources.UpdatedSystemFactor,
      ItemsResources.UpdatedSystemAdjHours,
      ItemsResources.SystemGlobalAdjHours,
      ItemsResources.UpdatedTotalSystemHours,
      ItemsResources.SystemBreakdownText
    );
  }

  private async DrawingOrSystemBreakdownValidation(
    drawingOrSystem,
    drawingOrSystemInitialHours,
    drawingOrSystemFactor,
    drawingOrSystemAdjHours,
    drawingOrSystemGlobalAdjHours,
    totalDrawingOrSystemHours,
    drawingOrSystemBreakdownText
  ) {
    const imageName = Guid.create().toString();
    await browser.takeScreenshot().then(png => {
      this.writeScreenShot(png, './apps/hcui-e2e/reports/' + imageName + '.png');
    });
    expect(await this.BreakdownFactoringPage.ReturnDrawingOrSystemTextboxValue()).toBe(drawingOrSystem);
    expect(await this.BreakdownFactoringPage.ReturnDrawingOrSystemInitialHoursTextboxValue()).toBe(
      drawingOrSystemInitialHours
    );
    expect(await this.BreakdownFactoringPage.ReturnDrawingOrSystemFactorTextboxValue()).toBe(drawingOrSystemFactor);
    expect(await this.BreakdownFactoringPage.ReturnDrawingOrSystemAdjHoursTextboxValue()).toBe(drawingOrSystemAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnDrawingOrSystemGlobalAdjHoursTextboxValue()).toBe(
      drawingOrSystemGlobalAdjHours
    );
    expect(await this.BreakdownFactoringPage.ReturnTotalDrawingOrSystemHoursTextboxValue()).toBe(
      totalDrawingOrSystemHours
    );
    expect(
      await this.BreakdownFactoringPage.ReturnDrawingOrSystemBreakdownTextValue(drawingOrSystemBreakdownText)
    ).toBe(drawingOrSystemBreakdownText);
  }

  private async GlobalFactorValidation(initialHours, globalFactor, globalAdjHours, totalGlobalHours) {
    const imageName = Guid.create().toString();
    await browser.takeScreenshot().then(png => {
      this.writeScreenShot(png, './apps/hcui-e2e/reports/' + imageName + '.png');
    });
    expect(await this.BreakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(initialHours);
    expect(await this.BreakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(globalFactor);
    expect(await this.BreakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(globalAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(totalGlobalHours);
  }

  private async writeScreenShot(data, filename) {
    const stream = fs.createWriteStream(filename);
    stream.write(new Buffer(data, 'base64'));
    stream.end();
  }  
} // end BreakdownFactoringValidation
