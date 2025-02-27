import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule, NgModel, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LoadFacade, Loading, LoadingOptions, TruePowerOptions } from '@hcworkspace/electricaldomain/load/data-access';
import { TranslocoDirective, TranslocoService, provideTranslocoScope } from '@ngneat/transloco';

import { decimalPlaceFormatter, isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { MAX_DECIMAL_PLACES_FOR_DISPLAY, NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { loader } from '../../transloco.scope';

@Component({
  selector: 'mep-load-loading',
  standalone: true,
  templateUrl: './load-loading.component.html',
  styleUrls: ['./load-loading.component.scss', '../../../../../../common/styles/common.styles.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatTooltipModule,
    ReactiveFormsModule,
    TranslocoDirective
  ],
  providers: [
    provideTranslocoScope({
      scope: 'load',
      loader: loader,
    }),
  ]
})
export class LoadLoadingComponent implements OnInit {
  static validationGroup = 'Loading';

  readonly designCurrentInputName: string = 'designCurrent';
  readonly truePowerInputName: string = 'truePower';
  readonly powerFactorInputName: string = 'powerFactor';
  readonly thirdHarmonicInputName: string = 'thirdHarmonic';

  isValidDesignCurrent: boolean;
  isValidPowerFactor: boolean;
  isValidThirdHarmonic: boolean;
  isValidTruePower: boolean;

  loading: Loading | null | undefined;
  loadingOptions: LoadingOptions | null | undefined;
  truePowerOptions: TruePowerOptions | undefined;
  maxDecimalPlaces: number = MAX_DECIMAL_PLACES_FOR_DISPLAY;
  truePowerPlaceholder: string;

  constructor(private readonly loadFacade: LoadFacade, private translocoService: TranslocoService) {
    this.isValidDesignCurrent = true;
    this.isValidPowerFactor = true;
    this.isValidThirdHarmonic = true;
    this.isValidTruePower = true;
    this.truePowerPlaceholder = this.translocoService.translate("load.loading.truePower");
    
    this.loadFacade.fetchedLoadingOptions$.pipe(takeUntilDestroyed()).subscribe(loadingOptions => {
      //console.log('%cIn fetchedLoadingOptions$.pipe()', 'background: black; color: LightGreen');

      if (!loadingOptions) {
        console.log("%cLoading options failed to initialize", "background: black; color: red");
        return;
      }

      this.loadingOptions = loadingOptions;

      //console.log("%ctruePowerOptions %o", "background: black; color: LightGreen", this.truePowerOptions);

      this.ValidateLoading();
    });

    this.loadFacade.fetchedLoad$.pipe(takeUntilDestroyed()).subscribe(load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-loading', 'background: black; color: LightGreen');

      if (!load) {
        console.log("%cLoading failed to initialize", "background: black; color: red");
        return;
      }

      this.loading = load.loading;

      this.ValidateLoading();
      
      //console.log("%cLoading %o", "background: black; color: LightGreen", this.loading);
    });

    this.loadFacade.truePowerOptions$.pipe(takeUntilDestroyed()).subscribe(truePowerOpts => {
      //console.log('%cIn truePowerOptions$.pipe() in mep-load-loading', 'background: black; color: LightGreen');

      if (!truePowerOpts) {
        console.log("%cTrue Power options failed to initialize", "background: black; color: red");
        return;
      }

      this.truePowerOptions = truePowerOpts;

      //console.log("%ctruePowerOptions %o", "background: black; color: LightGreen", this.truePowerOptions);

      this.isValidTruePower = this.hasVoltage();

      this.truePowerPlaceholder = 
        this.isValidTruePower 
        ? this.translocoService.translate("load.loading.truePower")
        : this.translocoService.translate("load.general.notApplicable");

      this.loadFacade.updateDetailsValidationErrors(
        true,
        LoadLoadingComponent.validationGroup,
        this.truePowerInputName
      );        
    });
  }

  ValidateLoading(): void {
    if (!this.loadingOptions || !this.loading) { return; }

    if (this.loadingOptions.current) {

      this.isValidDesignCurrent = isNumberValid(this.designCurrent, this.loadingOptions.current);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidDesignCurrent,
      LoadLoadingComponent.validationGroup,
      this.designCurrentInputName
    );

    if (this.loadingOptions.powerFactor) {

      this.isValidPowerFactor = isNumberValid(this.powerFactor, this.loadingOptions.powerFactor);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidPowerFactor,
      LoadLoadingComponent.validationGroup,
      this.powerFactorInputName
    );

    if (this.loadingOptions.thirdHarmonic) {

      this.isValidThirdHarmonic = isNumberValid(this.thirdHarmonic, this.loadingOptions.thirdHarmonic);
    }

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidThirdHarmonic,
      LoadLoadingComponent.validationGroup,
      this.thirdHarmonicInputName
    );
  }

  get designCurrent(): number {
    var uiDesignCurrent = decimalPlaceFormatter(Number(this.loading!.current), this.loadingOptions!.current.decimalPlaces);
    return uiDesignCurrent;
  }
  set designCurrent(value: number) {
    this.loading!.current = value;
  }

  get powerFactor(): number {
    var uiPowerFactor = decimalPlaceFormatter(
      Number(this.loading!.powerFactor),
      this.loadingOptions!.powerFactor.decimalPlaces
    );
    return uiPowerFactor;
  }
  set powerFactor(value: number) {
    this.loading!.powerFactor = value;
  }

  get thirdHarmonic(): number {
    var uiThirdHarmonic = decimalPlaceFormatter(
      Number(this.loading!.thirdHarmonic),
      this.loadingOptions!.thirdHarmonic.decimalPlaces
    );
    return uiThirdHarmonic;
  }
  set thirdHarmonic(value: number) {
    this.loading!.thirdHarmonic = value;
  }

  get calculatedTruePower(): number | null {
    //console.log(this.truePowerOptions?.calculatedTruePower);
    return this.hasVoltage()
      ? decimalPlaceFormatter(Number(this.truePowerOptions?.calculatedTruePower!),
          this.truePowerOptions?.decimalPlaces!)
      : null;
  }
  set calculatedTruePower(calculatedTruePower: number | null){
    this.truePowerOptions!.calculatedTruePower = calculatedTruePower ?? 0;
  }

  ngOnInit(): void {}

  showDesignCurrentAdditionalInfo(): boolean {
    var additionalInfo = this.loadingOptions!.current.additionalInfo;
    return additionalInfo !== undefined && additionalInfo !== null;
  }

  isLoadingValid(voltage: number, options: NumberOptions): boolean {
    return isNumberValid(voltage, options);
  }

  hasVoltage(): boolean {
    //console.log(this.truePowerOptions?.voltage);
    return this.truePowerOptions !== undefined ? this.truePowerOptions?.voltage != 0 : false;
  }

  onDesignCurrentEditing(model: NgModel): void {
    
    if (!this.loadingOptions?.current) { return; }

    this.isValidDesignCurrent = isNumberValid(model.value, this.loadingOptions.current);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidDesignCurrent,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onDesignCurrentEditComplete(designCurrent: number | null): void {
    
    if (!this.loadingOptions?.current) { return; }

    this.isValidDesignCurrent = isNumberValid(designCurrent, this.loadingOptions.current);

    if (this.isValidDesignCurrent) {
      this.loadFacade.updateDesignCurrent(designCurrent!);
    }
  }

  onTruePowerEditing(model: NgModel) {
    
    if (!this.truePowerOptions) { return; }

    this.isValidTruePower = isNumberValid(model.value, this.truePowerOptions);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidTruePower,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onTruePowerEditComplete(truePower: number | null) {
    
    if (!this.truePowerOptions) { return; }

    this.isValidTruePower = isNumberValid(truePower, this.truePowerOptions);

    if (this.isValidTruePower) {
      this.loadFacade.updateTruePower(truePower!);
    }
  }

  onPowerFactorEditing(model: NgModel) {
    
    if (!this.loadingOptions?.powerFactor) { return; }

    this.isValidPowerFactor = isNumberValid(model.value, this.loadingOptions.powerFactor);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidPowerFactor,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onPowerFactorEditComplete(powerFactor: number | null) {
    
    if (!this.loadingOptions?.powerFactor) { return; }

    this.isValidPowerFactor = isNumberValid(powerFactor, this.loadingOptions.powerFactor);

    if (this.isValidPowerFactor) {
      this.loadFacade.updatePowerFactor(powerFactor!);
    }
  }

  onThirdHarmonicEditing(model: NgModel) {
    
    if (!this.loadingOptions?.thirdHarmonic) { return; }

    this.isValidThirdHarmonic = isNumberValid(model.value, this.loadingOptions.thirdHarmonic);

    this.loadFacade.updateDetailsValidationErrors(
      this.isValidThirdHarmonic,
      LoadLoadingComponent.validationGroup,
      model.name
    );
  }

  onThirdHarmonicEditComplete(thirdHarmonic: number | null) {
    
    if (!this.loadingOptions?.thirdHarmonic) { return; }

    this.isValidThirdHarmonic = isNumberValid(thirdHarmonic, this.loadingOptions.thirdHarmonic);

    if (this.isValidThirdHarmonic) {
      this.loadFacade.updateThirdHarmonic(thirdHarmonic!);
    }
  }
}
