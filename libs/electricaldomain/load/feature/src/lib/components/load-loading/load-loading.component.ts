import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { CommonModule } from '@angular/common';
import { LoadEntity, LoadFacade, Loading, LoadingOptions, TruePowerOptions, calculateTruePower, calculateTruePowerSuccess, setCurrent, setPowerFactor, setThirdHarmonic} from '@hcworkspace/electricaldomain/load/data-access';
import { decimalPlaceFormatter, isNumberValid, numberValidationError, numberValidationErrorShort } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';

@Component({
  selector: 'mep-load-loading',
  standalone: true,
  templateUrl: './load-loading.component.html',
  styleUrls: ['./load-loading.component.scss', '../../../../../../common/styles/common.styles.scss'],
  imports: [
    CommonModule,
    FormsModule,
    MatInputModule,
    MatFormFieldModule,
    ReactiveFormsModule
  ],
})

export class LoadLoadingComponent implements OnInit {
  isValidDesignCurrent: boolean;
  isValidPowerFactor: boolean;
  isValidThirdHarmonic: boolean;
  isValidTruePower: boolean;
  loading: Loading | null | undefined
  loadingOptions: LoadingOptions | null | undefined;
  truePowerOptions: TruePowerOptions | undefined

  getStringDesignCurrent(): string {
    // en string
    return "Design Current (A)"

    // nl string
    //return "Design Current (A)"
  }

  getStringPowerFactor(): string {
    // en string
    return "Power Factor"

    // nl string
    //return "Power Factor"
  }

  getStringThirdHarmonic(): string {
    // en string
    return "Third Harmonic (%)"

    // nl string
    //return "Third Harmonic (%)"
  }

  getStringLoading(): string {
    // en string
    return "Loading Settings"

    // nl string
    //return "Loading Settings"
  }

  getStringCalculatedTruePower(): string {
    //en string
    return "True Power (W)";

    //nl string
    //return "True Power (W)";
  }

  getStringCalculatedTruePowerError(): string {
    return numberValidationErrorShort(this.calculatedTruePower, this.truePowerOptions!);
  }

  constructor(private readonly loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.isValidDesignCurrent = true;
    this.isValidPowerFactor = true;
    this.isValidThirdHarmonic = true;
    this.isValidTruePower = true;
  }

  get designCurrent(): number {
    var uiDesignCurrent = decimalPlaceFormatter(this.loading!.current, this.loadingOptions!.current.decimalPlaces);
    return uiDesignCurrent;
  }
  set designCurrent(value: number) {
    this.loading!.current = value;
  }

  get powerFactor(): number {
    var uiPowerFactor = decimalPlaceFormatter(this.loading!.powerFactor, this.loadingOptions!.powerFactor.decimalPlaces);
    return uiPowerFactor;
  }
  set powerFactor(value: number) {
    this.loading!.powerFactor = value;
  }

  get thirdHarmonic(): number {
    var uiThirdHarmonic = decimalPlaceFormatter(this.loading!.thirdHarmonic, this.loadingOptions!.thirdHarmonic.decimalPlaces);
    return uiThirdHarmonic;
  }
  set thirdHarmonic(value: number) {
    this.loading!.thirdHarmonic = value;
  }

  get calculatedTruePower(): any {
    console.log(this.truePowerOptions?.calculatedTruePower);
    return this.hasVoltage() ? decimalPlaceFormatter(Number(this.truePowerOptions?.calculatedTruePower!),
      this.truePowerOptions?.decimalPlaces!) : "N\\A";
  }


  set calculatedTruePower(calculatedTruePower: number){
    this.truePowerOptions!.calculatedTruePower = calculatedTruePower;
  }

  ngOnInit(): void {
    this.loadFacade.fetchedLoad$.pipe().subscribe(ld => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-loading', 'background: black; color: LightGreen');
      if (ld !== null && ld !== undefined) {
        this.loading = ld.loading;
      }
      else {
        console.log("Loading failed to initialize");
      }
    });

    this.loadFacade.truePowerOptions$.pipe().subscribe(truePowerOpts => {
      //console.log('%cIn truePowerOptions$.pipe() in mep-load-loading', 'background: black; color: LightGreen');
      if (truePowerOpts!== null && truePowerOpts !== undefined) {
        this.truePowerOptions = truePowerOpts;
      }
    });

    this.loadFacade.fetchedLoadingOptions$.pipe().subscribe(loadSettingOption => {
      //console.log('%cIn fetchedLoadingOptions$.pipe()', 'background: black; color: LightGreen');
      if (loadSettingOption !== null && loadSettingOption !== undefined) {
        this.loadingOptions = loadSettingOption;
        this.isValidDesignCurrent = isNumberValid(this.designCurrent, this.loadingOptions!.current);
        this.isValidPowerFactor = isNumberValid(this.powerFactor, this.loadingOptions!.powerFactor);
        this.isValidThirdHarmonic = isNumberValid(this.thirdHarmonic, this.loadingOptions!.thirdHarmonic);
      }
      else {
        console.log("Loading options are failed to initialize");
      }
    });
  }

  showLoadLoadingForm(): boolean {
    return this.loading !== undefined &&
      this.loadingOptions !== undefined && this.loading?.current !== undefined
      && this.loading?.powerFactor !== undefined && this.loading?.thirdHarmonic !== undefined
      && this.truePowerOptions !== undefined && this.truePowerOptions.calculatedTruePower !== null;
  }

  isLoadingValid(voltage: number, options: NumberOptions): boolean {
    return isNumberValid(voltage, options);
  }


  onUpdateDesignCurrent() {
    //console.log("Entered the \"onUpdateDesignCurrent\" function");
    console.log(this.designCurrent);
    this.isValidDesignCurrent = isNumberValid(this.loading!.current, this.loadingOptions!.current);

    if (this.isValidDesignCurrent) {
      this.UpdateDesignCurrent();
    }
  }

  onUpdatePowerFactor() {
    //console.log("Entered the \"onUpdatePowerFactor\" function");
    this.isValidPowerFactor = isNumberValid(this.loading!.powerFactor, this.loadingOptions!.powerFactor);

    if (this.isValidPowerFactor) {
      this.UpdatePowerFactor();
    }
  }

  onUpdateThirdHarmonic() {
    //console.log("Entered the \"onUpdateThirdHarmonic\" function");
    this.isValidThirdHarmonic = isNumberValid(this.loading!.thirdHarmonic, this.loadingOptions!.thirdHarmonic);

    if (this.isValidThirdHarmonic) {
      this.UpdateThirdHarmonic();
    }
  }

  onUpdateTruePower(): void {
    //console.log(this.calculatedTruePower);
    this.isValidTruePower = isNumberValid(this.truePowerOptions?.calculatedTruePower!, this.truePowerOptions!);

    if(this.isValidTruePower){
      this.UpdateTruePower();
    }
  }

  UpdateDesignCurrent(){
    this.store.dispatch(setCurrent({ current: this.loading!.current }));
  }

  UpdatePowerFactor(){
    this.store.dispatch(setPowerFactor({ powerFactor: this.loading!.powerFactor }));
  }

  UpdateThirdHarmonic() {
    this.store.dispatch(setThirdHarmonic({ thirdHarmonic: this.loading!.thirdHarmonic }));
  }

  UpdateTruePower(){
    this.store.dispatch(calculateTruePowerSuccess({calculatedTruePower: this.calculatedTruePower}));
  }

  hasVoltage(): boolean {
    //console.log(this.truePowerOptions?.voltage);
    return this.truePowerOptions !== undefined ? this.truePowerOptions?.voltage != 0 : false;
  }
}
