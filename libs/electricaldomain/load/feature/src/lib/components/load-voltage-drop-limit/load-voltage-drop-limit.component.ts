import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { VoltageDrop, VoltageDropOptions } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { Observable } from 'rxjs/internal/Observable';
import { Subscription } from 'rxjs/internal/Subscription';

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
export class LoadVoltageDropLimitComponent implements OnInit, OnDestroy {
  voltageDrop$: Observable<VoltageDrop | undefined>;
  voltageDropOptions$: Observable<VoltageDropOptions | undefined>;

  // The local minimum voltage.
  supplySecondaryV1Actual!: number | undefined;
  limitPercentage: number | undefined;
  localMinVoltage: number | undefined;

  subscriptions: Subscription[] = []

  constructor(private loadFacade: LoadFacade) {
    this.initialize();
    this.voltageDrop$ = loadFacade.voltageDrop$;
    this.voltageDropOptions$ = loadFacade.voltageDropOptions$;
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-voltage-drop-limit');

    var subscription1$ = this.loadFacade.supplySecondaryV1Actual$.pipe().subscribe(supplySecondaryV1Actual => {
      //console.log('%cIn supplySecondaryV1Actual$.pipe() in mep-load-voltage-drop-limit', 'background: black; color: LightGreen');
      if (supplySecondaryV1Actual !== undefined) {
        this.supplySecondaryV1Actual = supplySecondaryV1Actual;

        this.initializeLocalMinVoltage();
      }
    });
    this.subscriptions.push(subscription1$);

    var subscription2$ = this.loadFacade.voltageDropLimitPercentage$.pipe().subscribe(limitPercentage => {
      //console.log('%cIn limitPercentage$.pipe() in mep-load-voltage-drop-limit', 'background: black; color: LightGreen');
      if (limitPercentage !== undefined) {
        this.limitPercentage = limitPercentage;

        this.initializeLocalMinVoltage();
      }
    });
    this.subscriptions.push(subscription2$);
  }

  initializeLocalMinVoltage(): void {
    if (this.localMinVoltage === undefined && this.supplySecondaryV1Actual !== undefined && this.limitPercentage !== undefined) {
      // The Local Min Voltage needs to be initialized with the correct value.
      this.localMinVoltage = this.calculateLocalMinVoltage(this.supplySecondaryV1Actual, this.limitPercentage);
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe())
  }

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

  showLocalMinVoltage(localMinVoltageOpts: NumberOptions): boolean {
    return localMinVoltageOpts.available;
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
  // "When Voltage Drop Limit type is Specific Limit" region
  //

  // Limit Percentage

  uiLimitPercentage(limitPercentage: number, decimalPlaces: number): number {
    var uiLimitPercentage = decimalPlaceFormatter(limitPercentage, decimalPlaces);
    //console.log("Entered the \"uiLimitPercentage\" function, uiLimitPercentage is: " + uiLimitPercentage);

    return uiLimitPercentage;
  }

  onUpdateLimitPercentage(event: Event, limitPercentageOpts: NumberOptions, supplySecondaryV1Actual: number): void {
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

      // The Local Min Voltage needs to be updated.
      this.localMinVoltage = this.calculateLocalMinVoltage(supplySecondaryV1Actual, limitPercentage);
    }
  }

  calculateLocalMinVoltage(supplySecondaryV1Actual: number, limitPercentage: number): number {
    return supplySecondaryV1Actual - supplySecondaryV1Actual * limitPercentage / 100;
  }

  isValidLimitPercentage(limitPercentage: number, limitPercentageOpts: NumberOptions): boolean {
    //console.log("Entered the \"isValidLimitPercentage\" function, limitPercentage is: " + limitPercentage);
    return isNumberValid(limitPercentage, limitPercentageOpts);
  }

  // Local Min Voltage

  uiLocalMinVoltage(isFedBySupply: boolean, decimalPlaces: number): number {
    if (!isFedBySupply) {
      // returns NaN in order for the input box to show an empty string
      return NaN;
    }

    var uiLocalMinVoltage = decimalPlaceFormatter(this.localMinVoltage!, decimalPlaces);
    //console.log("Entered the \"uiLocalMinVoltage\" function, uiLocalMinVoltage is: " + uiLocalMinVoltage);

    return uiLocalMinVoltage;
  }

  onUpdateLocalMinVoltage(isFedBySupply: boolean, event: Event, localMinVoltageOpts: NumberOptions, supplySecondaryV1Actual: number): void {
    //console.log("Entered the \"onUpdateLocalMinVoltage\" function");

    if (!isFedBySupply) {
      return;
    }

    //console.log("event: " + event);
    this.localMinVoltage = (event.target as HTMLInputElement).valueAsNumber;
    //console.log("event Local Min Voltage value: " + this.localMinVoltage);

    // We manually set the Local Min Voltage HTMLInputElement value because we always want to show the user the value which is decimal place formatted.
    // One would expect this manual HTMLInputElement value set to not be necessary, considering that we already have the "uiLocalMinVoltage" function assigned to the input [value] property,
    // but without this manual set the value is not always decimal place formatted (only sometimes, due to a HTML limitation).
    (event.target as HTMLInputElement).valueAsNumber = this.uiLocalMinVoltage(isFedBySupply, localMinVoltageOpts.decimalPlaces);

    var isValidLocalMinVoltage = this.isValidLocalMinVoltage(isFedBySupply, localMinVoltageOpts);

    if (isValidLocalMinVoltage) {
      // The Limit Percentage needs to be updated.
      var limitPercentage = (supplySecondaryV1Actual - this.localMinVoltage) / supplySecondaryV1Actual * 100;
      this.loadFacade.updateLimitPercentage(limitPercentage);
    }
  }

  isValidLocalMinVoltage(isFedBySupply: boolean, localMinVoltageOpts: NumberOptions): boolean {
    //console.log("Entered the \"isValidLocalMinVoltage\" function, localMinVoltage is: " + this.localMinVoltage);

    if (!isFedBySupply) {
      return true;
    }

    return isNumberValid(this.localMinVoltage!, localMinVoltageOpts);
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

  getStringLocalMinVoltage(): string {
    // en string
    return "Minimum Voltage at Load Terminals (V)";

    // nl string
    //return "Minimale spanning bij aansluitklemmen verbruikers (V)";
  }
  
  getStringLocalMinVoltagePlaceholder(isFedBySupply: boolean): string {
    return isFedBySupply
      ? this.getStringLocalMinVoltage()
      : "";
  }

  getStringError(propertyName: string, numberOpts: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOpts);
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