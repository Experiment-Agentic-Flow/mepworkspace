import * as ItemsResources from '../../../../common/resources/estimates/estimate-setup/items/item-lists.resources.json';
import { BreakdownFactoringPage } from '../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';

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
      ItemsResources.TotalDrawingHours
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
      ItemsResources.TotalSystemHours
    );
  }

  public async UpdatedDrawingAndGlobalBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.Drawing,
      ItemsResources.DrawingInitialHours,
      ItemsResources.UpdatedDrawingFactor,
      ItemsResources.UpdatedDrawingAdjHours,
      ItemsResources.UpdatedDrawingGlobalAdjHours,
      ItemsResources.UpdatedTotalDrawingHoursWithGlobal
    );
  }

  public async UpdatedDrawingBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.Drawing,
      ItemsResources.DrawingInitialHours,
      ItemsResources.UpdatedDrawingFactor,
      ItemsResources.UpdatedDrawingAdjHours,
      ItemsResources.DrawingGlobalAdjHours,
      ItemsResources.UpdatedTotalDrawingHours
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
      ItemsResources.UpdatedTotalSystemHoursWithGlobal
    );
  }

  public async UpdatedSystemBreakdownValues() {
    await this.DrawingOrSystemBreakdownValidation(
      ItemsResources.System,
      ItemsResources.SystemInitialHours,
      ItemsResources.UpdatedSystemFactor,
      ItemsResources.UpdatedSystemAdjHours,
      ItemsResources.SystemGlobalAdjHours,
      ItemsResources.UpdatedTotalSystemHours
    );
  }

  private async DrawingOrSystemBreakdownValidation(
    drawingOrSystem,
    drawingOrSystemInitialHours,
    drawingOrSystemFactor,
    drawingOrSystemAdjHours,
    drawingOrSystemGlobalAdjHours,
    totalDrawingOrSystemHours
  ) {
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
  }

  private async GlobalFactorValidation(initialHours, globalFactor, globalAdjHours, totalGlobalHours) {
    expect(await this.BreakdownFactoringPage.ReturnGlobalInitialHoursTextboxValue()).toBe(initialHours);
    expect(await this.BreakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(globalFactor);
    expect(await this.BreakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(globalAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(totalGlobalHours);
  }
} // end BreakdownFactoringValidation
