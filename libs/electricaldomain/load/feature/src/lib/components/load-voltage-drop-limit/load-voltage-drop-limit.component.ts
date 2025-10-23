import { CommonModule } from '@angular/common';
import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit, Signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatInputModule } from '@angular/material/input';
import { provideTranslocoScope, TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { decimalPlaceFormatter, isNumberValid, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { VoltageDrop, VoltageDropOptions } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { loader } from '../../transloco.scope';

@Component({
    selector: 'mep-load-voltage-drop-limit',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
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
    ],
    templateUrl: './load-voltage-drop-limit.component.html',
    styleUrls: ['./load-voltage-drop-limit.component.scss', '../../../../../../common/styles/common.styles.scss']
})
export class LoadVoltageDropLimitComponent implements OnInit {
  static validationGroup = 'VoltageDropLimit';

  readonly limitPercentageInputName: string = 'limitPercentage';
  readonly localMinVoltageInputName: string = 'localMinVoltage';

  isInputEnabledSignal: Signal<boolean>;
  
  voltageDrop: VoltageDrop | null = null;
  voltageDropOptions: VoltageDropOptions | null = null;

  supplySecondaryV1Actual: number | null = null;
  limitPercentage: number | null = null;
  formatLimitPercentage: boolean;
  localMinVoltage: number | null = null;

  notApplicableString: string;

  constructor(
    private loadFacade: LoadFacade,
    translocoService: TranslocoService) {
    this.isInputEnabledSignal = loadFacade.inputEnabledSignal;
    this.initialize();

    loadFacade.voltageDrop$.pipe(takeUntilDestroyed()).subscribe(voltageDrop => {

      this.voltageDrop = voltageDrop ?? null;
    });

    loadFacade.voltageDropOptions$.pipe(takeUntilDestroyed()).subscribe(voltageDropOptions => {

      this.voltageDropOptions = voltageDropOptions ?? null;

      if (this.voltageDrop && !this.voltageDrop.useGlobalLimit && this.voltageDropOptions) {
        this.validateLimitPercentageAndLocalMinVoltage();
      }
    });

    // During the initialization of the component, the limitPercentage (i.e. "Voltage Drop Limit (%)") is formated to the correct number of decimal places.
    // Case 1: If the value of the limitPercentage was obtained during a calculation i.e. when the user modifies the localMinVoltage (i.e. "Minimum Voltage at Load Terminals (V)")
    // then the formating is needed.
    // Case 2: However, if the value of the limitPercentage was set by the user, then the formating is not needed.
    // Currently we do not have a mechanism to determine if we are dealing with case 1 or 2, so we will always format the value to the correct number of decimal places.
    // TODO: We could add a flag to the voltageDrop object in the state to determine if the value was calculated or set by the user as a future improvement.
    this.formatLimitPercentage = true;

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

    this.loadFacade.supplySecondaryV1Actual$.pipe(takeUntilDestroyed()).subscribe(supplySecondaryV1Actual => {
      //console.log('%cIn supplySecondaryV1Actual$ in mep-load-voltage-drop-limit', 'background: black; color: LightGreen');
      if (supplySecondaryV1Actual !== undefined) {
        this.supplySecondaryV1Actual = supplySecondaryV1Actual;

        this.initializeLocalMinVoltage();
      }
    });

    this.loadFacade.voltageDropLimitPercentage$.pipe(takeUntilDestroyed()).subscribe(limitPercentage => {
      //console.log('%cIn limitPercentage$ in mep-load-voltage-drop-limit', 'background: black; color: LightGreen');
      if (limitPercentage !== undefined) {
        this.limitPercentage = limitPercentage;

        this.initializeLocalMinVoltage();
      }
    });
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

  //
  // "Show" region
  //

  showVoltageDrop(): boolean {
    return !!((this.voltageDropOptions?.useGlobalLimit.available === true) && this.voltageDropOptions?.limitPercentage);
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

  validateLimitPercentageAndLocalMinVoltage(): void {
    // console.log("%cthis.voltageDropOptions: %o", "background:rgb(235, 248, 248); color: green;", this.voltageDropOptions);

    if (!this.voltageDropOptions) { return; }

    var isValidLimitPercentage = this.isValidLimitPercentage(this.limitPercentage, this.voltageDropOptions.limitPercentage);

    // console.log("%cthis.limitPercentage: %o", "background:rgb(235, 248, 248); color: green;", this.limitPercentage);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLimitPercentage,
      LoadVoltageDropLimitComponent.validationGroup,
      this.limitPercentageInputName
    );

    var isValidLocalMinVoltage = this.isValidLocalMinVoltage(this.localMinVoltage, this.voltageDropOptions);

    // console.log("%cthis.localMinVoltage: %o", "background:rgb(235, 248, 248); color: green;", this.localMinVoltage);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLocalMinVoltage,
      LoadVoltageDropLimitComponent.validationGroup,
      this.localMinVoltageInputName
    );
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

  get limitPercentageUi(): number {
    if (!this.limitPercentage || !this.voltageDropOptions) {
      return 0;
    }

    return this.formatLimitPercentage 
      ? decimalPlaceFormatter(this.limitPercentage, this.voltageDropOptions.limitPercentage.decimalPlaces)
      : this.limitPercentage;
  }
  set limitPercentageUi(limitPercentageUi: number){
    this.limitPercentage = limitPercentageUi;
    this.formatLimitPercentage = false;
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

    var isValidLimitPercentage = this.isValidLimitPercentage(model.value, voltageDropOpts.limitPercentage);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLimitPercentage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );

    if (isValidLimitPercentage) {
      this.loadFacade.updateLimitPercentage(this.limitPercentage!);

      // The Local Min Voltage needs to be updated:
      this.localMinVoltage =
        this.calculateLocalMinVoltage(
          voltageDropOpts.supplySecondaryV1Actual, this.limitPercentage!, voltageDropOpts.localMinVoltage.decimalPlaces);
    
      this.loadFacade.updateVoltageDropValidationErrors(
        true,
        LoadVoltageDropLimitComponent.validationGroup,
        this.localMinVoltageInputName
      );
    }
  }

  calculateLocalMinVoltage(supplySecondaryV1Actual: number, limitPercentage: number, decimalPlaces: number | undefined): number {
    const calculateLocalMinVoltage = supplySecondaryV1Actual - supplySecondaryV1Actual * limitPercentage / 100;
    return decimalPlaceFormatter(calculateLocalMinVoltage, decimalPlaces);
  }

  isValidLimitPercentage(limitPercentage: number | null, limitPercentageOpts: NumberOptions): boolean {
    //console.log("Entered the \"isValidLimitPercentage\" function, limitPercentage is: " + limitPercentage);
    return isNumberValid(limitPercentage, limitPercentageOpts);
  }

  // Local Min Voltage

  get localMinVoltageUi(): number | null {
    if (!this.voltageDropOptions?.isFedBySupply || this.localMinVoltage == null) {
      return null;
    }

    return this.localMinVoltage;
  }
  set localMinVoltageUi(localMinVoltageUi: number){
    this.localMinVoltage = localMinVoltageUi;
  }

  onLocalMinVoltageEditing(model: NgModel, voltageDropOpts: VoltageDropOptions): void {
    
    var isValidLocalMinVoltage = this.isValidLocalMinVoltage(model.value, voltageDropOpts);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLocalMinVoltage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );
  }

  onLocalMinVoltageEditComplete(model: NgModel, voltageDropOpts: VoltageDropOptions): void {
    //console.log("Entered the \"onUpdateLocalMinVoltage\" function");

    if ((this.localMinVoltage === null) || !voltageDropOpts.isFedBySupply) { return; }

    var isValidLocalMinVoltage = this.isValidLocalMinVoltage(this.localMinVoltage, voltageDropOpts);

    this.loadFacade.updateVoltageDropValidationErrors(
      isValidLocalMinVoltage,
      LoadVoltageDropLimitComponent.validationGroup,
      model.name
    );

    if (isValidLocalMinVoltage) {
      // The Limit Percentage needs to be updated:
      const limitPercentage =
        (voltageDropOpts.supplySecondaryV1Actual - this.localMinVoltage) / voltageDropOpts.supplySecondaryV1Actual * 100;
      
      // When the value of the limit percentage is obtained during a calculation i.e. when the user modifies the localMinVoltage (i.e. "Minimum Voltage at Load Terminals (V)")
      // then formating is required.  
      this.formatLimitPercentage = true;
      
      this.loadFacade.updateVoltageDropValidationErrors(
        true,
        LoadVoltageDropLimitComponent.validationGroup,
        this.limitPercentageInputName
      );
    
      this.loadFacade.updateLimitPercentage(limitPercentage);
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