import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { MAX_DECIMAL_PLACES_FOR_DISPLAY, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { VoltageDrop, VoltageDropOptions } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { Observable } from 'rxjs/internal/Observable';
import { Subscription } from 'rxjs/internal/Subscription';
import { loader } from '../../transloco.scope';

@Component({
  selector: 'mep-load-voltage-drop-limit',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatChipsModule,
    MatInputModule,
    TranslocoDirective
  ],
  providers: [
    provideTranslocoScope({
      scope: 'load',
      loader: loader,
    }),
  ]
,
  templateUrl: './load-voltage-drop-limit.component.html',
  styleUrls: ['./load-voltage-drop-limit.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadVoltageDropLimitComponent implements OnInit, OnDestroy {
  static validationGroup = 'VoltageDropLimit';

  readonly limitPercentageInputName: string = 'limitPercentage';
  readonly localMinVoltageInputName: string = 'localMinVoltage';
  
  voltageDrop$: Observable<VoltageDrop | undefined>;
  voltageDropOptions$: Observable<VoltageDropOptions | undefined>;

  // The local minimum voltage.
  supplySecondaryV1Actual: number | null = null;
  limitPercentage: number | null = null;
  localMinVoltage: number | null = null;

  subscriptions: Subscription[] = [];
  notApplicableString: string;

  constructor(
    private loadFacade: LoadFacade,
    translocoService: TranslocoService) {
    this.initialize();
    this.voltageDrop$ = loadFacade.voltageDrop$;
    this.voltageDropOptions$ = loadFacade.voltageDropOptions$;
    this.notApplicableString = translocoService.translate("load.general.notApplicable");
    //console.log('%cnotApplicableString = %s', 'background: black; color: LightBlue', this.notApplicableString);
    }

  ngOnInit(): void {

    this.loadFacade.updateVoltageDropValidationErrors(
      true,
      LoadVoltageDropLimitComponent.validationGroup,
      this.limitPercentageInputName
    );

    this.loadFacade.updateVoltageDropValidationErrors(
      true,
      LoadVoltageDropLimitComponent.validationGroup,
      this.localMinVoltageInputName
    );
  }

  initialize(): void {
    //console.log('initialize in mep-load-voltage-drop-limit');

    var subscription1$ = this.loadFacade.supplySecondaryV1Actual$.subscribe(supplySecondaryV1Actual => {
      //console.log('%cIn supplySecondaryV1Actual$ in mep-load-voltage-drop-limit', 'background: black; color: LightGreen');
      if (supplySecondaryV1Actual !== undefined) {
        this.supplySecondaryV1Actual = supplySecondaryV1Actual;

        this.initializeLocalMinVoltage();
      }
    });
    this.subscriptions.push(subscription1$);

    var subscription2$ = this.loadFacade.voltageDropLimitPercentage$.subscribe(limitPercentage => {
      //console.log('%cIn limitPercentage$ in mep-load-voltage-drop-limit', 'background: black; color: LightGreen');
      if (limitPercentage !== undefined) {
        this.limitPercentage = limitPercentage;

        this.initializeLocalMinVoltage();
      }
    });
    
    this.subscriptions.push(subscription2$);
  }

  initializeLocalMinVoltage(): void {
    if (this.localMinVoltage === null && this.supplySecondaryV1Actual !== null && this.limitPercentage !== null) {
      // The Local Min Voltage needs to be initialized with the correct value.
      this.localMinVoltage = this.calculateLocalMinVoltage(
        this.supplySecondaryV1Actual, 
        this.limitPercentage, 
        this.loadFacade.voltageDropLocalMinVoltageDecimalPlacesSignal()
      );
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

  onLimitPercentageEditing(model: NgModel, voltageDropOpts: VoltageDropOptions): void {
    
    if (!voltageDropOpts?.limitPercentage) { return; }

    var isValidLimitPercentage = this.isValidLimitPercentage(model.value, voltageDropOpts.limitPercentage);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLimitPercentage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );
  }

  onLimitPercentageEditComplete(model: NgModel, voltageDropOpts: VoltageDropOptions): void {

    // console.log("%climitPercentage: %o", "background:rgb(235, 248, 248); color: green;", limitPercentage);

    if ((model.value === null) || !voltageDropOpts?.limitPercentage) { return; }

    this.limitPercentage = parseFloat(Number(model.value).toFixed(voltageDropOpts.limitPercentage.decimalPlaces));

    var isValidLimitPercentage = this.isValidLimitPercentage(this.limitPercentage, voltageDropOpts.limitPercentage);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLimitPercentage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );

    if (isValidLimitPercentage) {
      this.loadFacade.updateLimitPercentage(this.limitPercentage);

      // The Local Min Voltage needs to be updated.
      this.localMinVoltage =
        this.calculateLocalMinVoltage(
          voltageDropOpts.supplySecondaryV1Actual, this.limitPercentage, voltageDropOpts.localMinVoltage.decimalPlaces);
    }
  }

  calculateLocalMinVoltage(supplySecondaryV1Actual: number, limitPercentage: number, decimalPlaces: number): number {
    return parseFloat(
      (supplySecondaryV1Actual - supplySecondaryV1Actual * limitPercentage / 100).toFixed(decimalPlaces)
    );
  }

  isValidLimitPercentage(limitPercentage: number | null, limitPercentageOpts: NumberOptions): boolean {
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

  onLocalMinVoltageEditing(model: NgModel, voltageDropOpts: VoltageDropOptions): void {
    
    // if (!localMinVoltageOpts.isFedBySupply) { return; }

    // this.localMinVoltage = localMinVoltage;

    var isValidLocalMinVoltage = this.isValidLocalMinVoltage(model.value, voltageDropOpts);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLocalMinVoltage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );
  }

  onLocalMinVoltageEditComplete(model: NgModel, voltageDropOpts: VoltageDropOptions): void {
    //console.log("Entered the \"onUpdateLocalMinVoltage\" function");

    if ((model.value === null) || !voltageDropOpts.isFedBySupply) { return; }

    this.localMinVoltage = parseFloat(Number(model.value).toFixed(voltageDropOpts.localMinVoltage.decimalPlaces));
    //console.log("event Local Min Voltage value: " + this.localMinVoltage);

    var isValidLocalMinVoltage = this.isValidLocalMinVoltage(this.localMinVoltage, voltageDropOpts);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLocalMinVoltage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );

    if (isValidLocalMinVoltage) {
      // The Limit Percentage needs to be updated.
      const limitPercentage =
        (voltageDropOpts.supplySecondaryV1Actual - this.localMinVoltage) / voltageDropOpts.supplySecondaryV1Actual * 100;
        
      this.limitPercentage =
        parseFloat(limitPercentage.toFixed(voltageDropOpts.limitPercentage.decimalPlaces));

      this.loadFacade.updateLimitPercentage(this.limitPercentage);
    }
  }

  isValidLocalMinVoltage(localMinVoltage: number | null, localMinVoltageOpts: VoltageDropOptions): boolean {
    //console.log("Entered the \"isValidLocalMinVoltage\" function, localMinVoltage is: " + this.localMinVoltage);

    if (!localMinVoltageOpts.isFedBySupply) { return true; }

    return isNumberValid(localMinVoltage, localMinVoltageOpts.localMinVoltage);
  }

  //
  // "When Voltage Drop Limit type is Global Limit" region
  //

  uiLimitVoltDropApplied(isFedBySupply: boolean, limitVoltDropApplied: number | null, decimalPlaces: number): any {
    return isFedBySupply
      ? limitVoltDropApplied === null
        ? this.notApplicableString
        : decimalPlaceFormatter(limitVoltDropApplied, decimalPlaces)
      : "";
  }

  uiWiringSystemLength(wiringSystemLength: number | null, decimalPlaces: number): any {
    return wiringSystemLength === null
      ? this.notApplicableString
      : decimalPlaceFormatter(wiringSystemLength, decimalPlaces);
  }

  uiExtraAllowance(isFedBySupply: boolean, extraAllowance: number | null, decimalPlaces: number): any {
    return isFedBySupply
      ? extraAllowance === null
        ? this.notApplicableString
        : decimalPlaceFormatter(extraAllowance, decimalPlaces)
      : "";
  }

  uiTotalAllowance(isFedBySupply: boolean, totalAllowance: number | null, decimalPlaces: number): any {
    return isFedBySupply
      ? totalAllowance === null
        ? this.notApplicableString
        : decimalPlaceFormatter(totalAllowance, decimalPlaces)
      : "";
  }

  getStringError(propertyName: string, numberOpts: NumberOptions): string {
    return numberValidationErrorShort(propertyName, numberOpts);
  }
}