import * as fs from 'fs';
import { Guid } from 'guid-typescript';
import { browser } from 'protractor/built';
import * as DrawingBreakdownResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/drawing-breakdown/drawing-breakdown.resources';
import * as GlobalFactorResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/global-factor/global-factor.resources';
import * as SystemBreakdownResources from '../../../../common/resources/estimates/closeout/labor/breakdown-factoring/system-breakdown/system-breakdown.resources';
import * as LaborResources from '../../../../common/resources/estimates/closeout/labor/labor.resources';
import { BreakdownFactoringPage } from '../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';
import { LaborPage } from '../../../../page-models/estimates/closeout/labor/labor.page';

export class BreakdownFactoringValidation {
  constructor() {
    this.BreakdownFactoringPage = new BreakdownFactoringPage();
  }

  BreakdownFactoringPage: BreakdownFactoringPage;

  public async InitialDrawingBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      DrawingBreakdownResources.Drawing,
      DrawingBreakdownResources.DrawingInitialHours,
      DrawingBreakdownResources.DrawingFactor,
      DrawingBreakdownResources.DrawingAdjHours,
      DrawingBreakdownResources.DrawingGlobalAdjHours,
      DrawingBreakdownResources.TotalDrawingHours,
      DrawingBreakdownResources.DrawingBreakdownText
    );
  }

  public async InitialGlobalFactorValues() {
    await this.GlobalFactorValidation(
      GlobalFactorResources.GlobalInitialHours,
      GlobalFactorResources.GlobalFactor,
      GlobalFactorResources.GlobalAdjHours,
      GlobalFactorResources.TotalGlobalHours
    );
  }

  public async InitialSystemBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      SystemBreakdownResources.System,
      SystemBreakdownResources.SystemInitialHours,
      SystemBreakdownResources.SystemFactor,
      SystemBreakdownResources.SystemAdjHours,
      SystemBreakdownResources.SystemGlobalAdjHours,
      SystemBreakdownResources.TotalSystemHours,
      SystemBreakdownResources.SystemBreakdownText
    );
  }

  public async MainBreakdownFactoringValues() {
    await browser.takeScreenshot().then(png => {
      this.writeScreenShot(png);
    });
    expect(await new LaborPage().ReturnBreakdownFactoringFactoredHoursValue()).toBe(
      LaborResources.BreakdownFactoringFactoredHours
    );
    expect(await new LaborPage().ReturnBreakdownFactoringTotalCostValue()).toBe(
      LaborResources.BreakdownFactoringTotalCost
    );
  }

  public async UpdatedDrawingAndGlobalBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      DrawingBreakdownResources.Drawing,
      DrawingBreakdownResources.DrawingInitialHours,
      DrawingBreakdownResources.UpdatedDrawingFactor,
      DrawingBreakdownResources.UpdatedDrawingAdjHours,
      DrawingBreakdownResources.UpdatedDrawingGlobalAdjHours,
      DrawingBreakdownResources.UpdatedTotalDrawingHoursWithGlobal,
      DrawingBreakdownResources.DrawingBreakdownText
    );
  }

  public async UpdatedDrawingBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      DrawingBreakdownResources.Drawing,
      DrawingBreakdownResources.DrawingInitialHours,
      DrawingBreakdownResources.UpdatedDrawingFactor,
      DrawingBreakdownResources.UpdatedDrawingAdjHours,
      DrawingBreakdownResources.DrawingGlobalAdjHours,
      DrawingBreakdownResources.UpdatedTotalDrawingHours,
      DrawingBreakdownResources.DrawingBreakdownText
    );
  }

  public async UpdatedGlobalFactorValues() {
    await this.GlobalFactorValidation(
      GlobalFactorResources.GlobalInitialHours,
      GlobalFactorResources.UpdatedGlobalFactor,
      GlobalFactorResources.UpdatedGlobalAdjHours,
      GlobalFactorResources.UpdatedTotalGlobalHours
    );
  }

  public async UpdatedSystemAndGlobalBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      SystemBreakdownResources.System,
      SystemBreakdownResources.SystemInitialHours,
      SystemBreakdownResources.UpdatedSystemFactor,
      SystemBreakdownResources.UpdatedSystemAdjHours,
      SystemBreakdownResources.UpdatedSystemGlobalAdjHours,
      SystemBreakdownResources.UpdatedTotalSystemHoursWithGlobal,
      SystemBreakdownResources.SystemBreakdownText
    );
  }

  public async UpdatedSystemBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      SystemBreakdownResources.System,
      SystemBreakdownResources.SystemInitialHours,
      SystemBreakdownResources.UpdatedSystemFactor,
      SystemBreakdownResources.UpdatedSystemAdjHours,
      SystemBreakdownResources.SystemGlobalAdjHours,
      SystemBreakdownResources.UpdatedTotalSystemHours,
      SystemBreakdownResources.SystemBreakdownText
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
    await browser.takeScreenshot().then(png => {
      this.writeScreenShot(png);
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
    await browser.takeScreenshot().then(png => {
      this.writeScreenShot(png);
    });
    expect(await this.BreakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(initialHours);
    expect(await this.BreakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(globalFactor);
    expect(await this.BreakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(globalAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(totalGlobalHours);
  }

  private async writeScreenShot(data) {
    const imageName = Guid.create().toString();
    const stream = fs.createWriteStream('./apps/hcui-e2e/reports/' + imageName + '.png');
    stream.write(new Buffer(data, 'base64'));
    stream.end();
  }
} // end BreakdownFactoringValidation
