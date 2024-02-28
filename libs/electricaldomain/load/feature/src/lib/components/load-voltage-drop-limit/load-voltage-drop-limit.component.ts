import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { VoltageDrop, VoltageDropOptions } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { Observable } from 'rxjs/internal/Observable';

@Component({
  selector: 'mep-load-voltage-drop-limit',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatInputModule,
  ],
  templateUrl: './load-voltage-drop-limit.component.html',
  styleUrls: ['./load-voltage-drop-limit.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadVoltageDropLimitComponent implements OnInit {
  voltageDrop$: Observable<VoltageDrop | undefined>;
  voltageDropOptions$: Observable<VoltageDropOptions | undefined>;

  constructor(private loadFacade: LoadFacade) {
    this.voltageDrop$ = loadFacade.voltageDrop$;
    this.voltageDropOptions$ = loadFacade.voltageDropOptions$;
  }

  ngOnInit(): void { }

  //
  // "Show" region
  //

  showVoltageDrop(opts: VoltageDropOptions | null | undefined): boolean {
    return opts !== undefined && opts !== null &&
      opts.useGlobalLimit !== undefined && opts.useGlobalLimit.available &&
      opts.limitPercentage !== undefined;
  }

  showLimitPercentage(limitPercentageOpts: NumberOptions): boolean {
    return limitPercentageOpts.available;
  }
  
  showLimitVoltDropApplied(limitVoltDropAppliedOpts: NumberOptions): boolean {
    return limitVoltDropAppliedOpts.available;
  }

  showWiringSystemLength(wiringSystemLengthOpts: NumberOptions): boolean {
    return wiringSystemLengthOpts.available;
  }

  showExtraAllowance(extraAllowanceOpts: NumberOptions): boolean {
    return extraAllowanceOpts.available;
  }

  showTotalAllowance(totalAllowanceOpts: NumberOptions): boolean {
    return totalAllowanceOpts.available;
  }

  //
  // "Voltage Drop Limit type" region
  //

  onClickApplyGlobalLimit(): void {
    console.log("Apply Global Limit chip clicked");

    this.loadFacade.updateUseGlobalLimit(true);
  }

  onClickDefineSpecificLimit(): void {
    console.log("Define Specific Limit chip clicked");

    this.loadFacade.updateUseGlobalLimit(false);
  }

  isApplyGlobalLimit(useGlobalLimit: boolean): boolean {
    return useGlobalLimit;
  }

  isDefineSpecificLimit(useGlobalLimit: boolean): boolean {
    return !useGlobalLimit;
  }

  //
  // "Limit Percentage" region
  //

  uiLimitPercentage(limitPercentage: number, decimalPlaces: number): number {
    var uiLimitPercentage = decimalPlaceFormatter(limitPercentage, decimalPlaces);
    //console.log("Entered the \"uiLimitPercentage\" function, uiLimitPercentage is: " + uiLimitPercentage);

    return uiLimitPercentage;
  }

  onUpdateLimitPercentage(event: Event, limitPercentageOpts: NumberOptions): void {
    //console.log("Entered the \"onUpdateLimitPercentage\" function");

    //console.log("event: " + event);
    var limitPercentage = (event.target as HTMLInputElement).valueAsNumber;
    //console.log("event Limit Percentage value: " + limitPercentage);

    // We manually set the Limit Percentage HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiLimitPercentage" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiLimitPercentage(limitPercentage, limitPercentageOpts.decimalPlaces);

    var isValidLimitPercentage = this.isValidLimitPercentage(limitPercentage, limitPercentageOpts);

    if (isValidLimitPercentage) {
      this.loadFacade.updateLimitPercentage(limitPercentage);
    }
  }

  isValidLimitPercentage(limitPercentage: number, limitPercentageOpts: NumberOptions): boolean {
    //console.log("Entered the \"isValidLimitPercentage\" function, limitPercentage is: " + limitPercentage);
    return isNumberValid(limitPercentage, limitPercentageOpts);
  }

  //
  // "When Voltage Drop Limit type is Global Limit" region
  //

  uiLimitVoltDropApplied(isFedBySupply: boolean, limitVoltDropApplied: number | null, decimalPlaces: number): any {
    return isFedBySupply
      ? limitVoltDropApplied === null
        ? this.getStringNotApplicable()
        : decimalPlaceFormatter(limitVoltDropApplied, decimalPlaces)
      : "";
  }

  uiWiringSystemLength(wiringSystemLength: number | null, decimalPlaces: number): any {
    return wiringSystemLength === null 
    ? this.getStringNotApplicable()
    : decimalPlaceFormatter(wiringSystemLength, decimalPlaces);
  }

  uiExtraAllowance(isFedBySupply: boolean, extraAllowance: number | null, decimalPlaces: number): any {
    return isFedBySupply
      ? extraAllowance === null
        ? this.getStringNotApplicable()
        : decimalPlaceFormatter(extraAllowance, decimalPlaces)
      : "";
  }

  uiTotalAllowance(isFedBySupply: boolean, totalAllowance: number | null, decimalPlaces: number): any {
    return isFedBySupply
      ? totalAllowance === null
        ? this.getStringNotApplicable()
        : decimalPlaceFormatter(totalAllowance, decimalPlaces)
      : "";
  }

  //
  // "Strings" region
  //

  getStringVoltageDropLimit(): string {
    // en string
    return "Voltage Drop Limit";

    // nl string
    //return "Grenswaarde spanningsverlies";
  }

  getStringApplyGlobalLimit(): string {
    // en string
    return "Apply Global Limit";

    // nl string
    //return "Grenswaarden van voeding toepassen";
  }

  getStringDefineSpecificLimit(): string {
    // en string
    return "Define Specific Limit";

    // nl string
    //return "Specifieke grenswaarde definiëren";
  }

  getStringVoltageDropLimitPercentage(): string {
    return this.getStringVoltageDropLimit() + " (%)";
  }

  getStringLimitPercentageError(limitPercentageOpts: NumberOptions): string {
    return numberValidationErrorShort(this.getStringVoltageDropLimitPercentage(), limitPercentageOpts);
  }

  getStringLimitVoltDropApplied(): string {
    // en string
    return "Limit in active supply (%)";

    // nl string
    //return "Grenswaarde in actieve voeding (%)";
  }

  getStringWiringSystemLength(): string {
    // en string
    return "Wiring System Length (m)";

    // nl string
    //return "Lengte bedradingssysteem (m)";
  }

  getStringExtraAllowance(): string {
    // en string
    return "Extra Allowance (%)";

    // nl string
    //return "Aanvullende tolerantie (%)";
  }

  getStringTotalAllowance(): string {
    // en string
    return "Total Voltage Drop Allowance (%)";

    // nl string
    //return "Tolerantie totale spanningsverlies (%)";
  }

  getStringNotApplicable(): string {
    // en string
    return "N/A";

    // nl string
    //return "N.v.t.";
  }
}