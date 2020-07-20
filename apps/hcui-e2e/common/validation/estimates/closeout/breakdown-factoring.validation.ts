import { BreakdownFactoringPage } from '../../../../page-models/estimates/closeout/labor/breakdown-factoring.page';

export class BreakdownFactoringValidation {
  constructor() {
    this.BreakdownFactoringPage = new BreakdownFactoringPage();
  }

  BreakdownFactoringPage: BreakdownFactoringPage;

  public async InitialGlobalFactorValues() {
    await this.GlobalFactorValidation('100.000', '1.000', '', '0.000');
  }

  public async InitialSystemBreakdownValues() {
    await this.SystemBreakdownValidation('Sanitary Vent', '100.000', '1.000', '', '0.000', '100.000');
  }

  public async UpdatedGlobalFactorValues() {
    await this.GlobalFactorValidation('100.000', '10.000', '900.000', '1,000.000');
  }

  public async UpdatedSystemBreakdownValues() {
    await this.SystemBreakdownValidation('Sanitary Vent', '100.000', '10.000', '900.000', '0.000', '1,000.000');
  }

  private async GlobalFactorValidation(initialHours, globalFactor, globalAdjHours, totalGlobalHours) {
    expect(await this.BreakdownFactoringPage.ReturnInitialHoursTextboxValue()).toBe(initialHours);
    expect(await this.BreakdownFactoringPage.ReturnGlobalFactorTextboxValue()).toBe(globalFactor);
    expect(await this.BreakdownFactoringPage.ReturnGlobalAdjHoursTextboxValue()).toBe(globalAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnTotalGlobalHoursTextboxValue()).toBe(totalGlobalHours);
  }

  private async SystemBreakdownValidation(
    system,
    systemInitialHours,
    sytemFactor,
    systemAdjHours,
    systemGlobalAdjHours,
    totalSystemHours
  ) {
    expect(await this.BreakdownFactoringPage.ReturnSystemTextboxValue()).toBe(system);
    expect(await this.BreakdownFactoringPage.ReturnSystemInitialHoursTextboxValue()).toBe(systemInitialHours);
    expect(await this.BreakdownFactoringPage.ReturnSystemFactorTextboxValue()).toBe(sytemFactor);
    expect(await this.BreakdownFactoringPage.ReturnSystemAdjHoursTextboxValue()).toBe(systemAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnSystemGlobalAdjHoursTextboxValue()).toBe(systemGlobalAdjHours);
    expect(await this.BreakdownFactoringPage.ReturnTotalSystemHoursTextboxValue()).toBe(totalSystemHours);
  }
} // end BreakdownFactoringValidation
