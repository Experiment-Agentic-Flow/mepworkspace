import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { VoltageDropMode, VoltageDropSettings, VoltageDropSettingsOptions,  SelectionOption } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, fetchVoltageDropSettingsOptions, setVoltageDropSettings } from '@hcworkspace/electricaldomain/supply/data-access';
import { MatRadioChange } from '@angular/material/radio';
import { isNumberInputValueValid, numberInputValidationError, calcVoltageDropLimitPercent, calcVoltageDropMinVoltageLimit, calcVoltageDropVoltageLimit, decimalPlaceFormatter } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

@Component({
  selector: 'mep-supply-voltagedropsetting',
  templateUrl: './supply-voltagedropsetting.component.html',
  styleUrls: ['./supply-voltagedropsetting.component.scss', '../supply/supply.component.scss'],
})
export class SupplyVoltagedropsettingComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidLimitPercent = true;
    this.ligtingLimitPercent = 0;
    this.otherLimitPercent = 0;
    this.ligtingVoltage = 0;
    this.otherVoltage = 0;
    this.minimumVoltage = 0;
    this.limitVoltage = 0;
  }

  @Input() voltageDropSettings: VoltageDropSettings | undefined
  @Input() voltageDropSettingsOptions: VoltageDropSettingsOptions | undefined;
  @Input() nominalSinglePhaseVoltage: number | undefined;

  @Output() changeIsValidVoltageLimitPercent = new EventEmitter();

  isValidLimitPercent: boolean;
  ligtingLimitPercent : number;
  otherLimitPercent : number;
  ligtingVoltage : number;
  otherVoltage : number;
  minimumVoltage : number;
  limitVoltage : number;
  VoltageDropMode = VoltageDropMode;
  
  ngOnInit(): void {
    this.onUpdateSupplyType();
    this.onUpdateLimitPercent();
  }

  onUpdateVoltageDropMode(): void {
    console.log("Entered the onUpdateVoltageDropMode");
    console.log("Called the \"fetchVoltageDropSettingsOptions\" action");
    this.triggerFetchVoltageDropSettingOption();
  }

  getVoltageDropModeOption(mode: VoltageDropMode): SelectionOption<VoltageDropMode>{
        return this.voltageDropSettingsOptions!.voltageDropMode.availableOptions.find(obj => obj.value == mode)!;
  }

  onAddAdditionalWiringSystems(): void{
    this.triggerSetVoltageDropSettingInState();
  }

  triggerFetchVoltageDropSettingOption(): void{
    this.store.dispatch(fetchVoltageDropSettingsOptions({voltageDropSettings: this.voltageDropSettings!}));
  }

  triggerSetVoltageDropSettingInState(): void{
    this.store.dispatch(setVoltageDropSettings({voltageDropSettings: this.voltageDropSettings!}));
  }

  onUpdateSupplyType(): void {
    var option = this.voltageDropSettingsOptions!.supplyType.availableOptions.find(obj => obj.value == this.voltageDropSettings!.supplyType);
    this.ligtingLimitPercent = option?.lightingLimitPercent!;
    this.otherLimitPercent = option?.othersLimitPercent!;
    this.ligtingVoltage = calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, option?.lightingLimitPercent!);
    this.otherVoltage = calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, option?.othersLimitPercent!);
    this.triggerSetVoltageDropSettingInState();
  }

  onUpdateLimitPercent(): void {
    console.log("Entered the \"onUpdateLimitPercent\" function");
    if(isNumberInputValueValid(this.voltageDropSettings?.limitsPercent!, this.voltageDropSettingsOptions?.limitsPercent!))
    {
      this.isValidLimitPercent = true;
      this.limitVoltage = decimalPlaceFormatter(calcVoltageDropVoltageLimit(this.getActualSinglePhaseVoltage(false)!, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
      this.minimumVoltage = decimalPlaceFormatter(calcVoltageDropMinVoltageLimit(this.getActualSinglePhaseVoltage(true), this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
      this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(this.voltageDropSettings!.limitsPercent, this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
      this.triggerSetVoltageDropSettingInState();
    }
    else
    {
      this.isValidLimitPercent = false;
    }
    console.log(this.isValidLimitPercent);
    this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
  }

  getActualSinglePhaseVoltage(isMinVolt: boolean) : number{
    return isMinVolt? this.voltageDropSettingsOptions?.minVoltageDropLimits.maxValue! : this.voltageDropSettingsOptions?.voltageDropLimits.maxValue!;
  }

  showLimitPercentValidationError(): boolean {
    return this.voltageDropSettingsOptions !== undefined && this.voltageDropSettingsOptions.limitsPercent.available && 
    !isNumberInputValueValid(this.voltageDropSettings?.limitsPercent!, this.voltageDropSettingsOptions.limitsPercent!);
  }

  limitPercentValidationError(): string {
    return numberInputValidationError("Limit percent", this.voltageDropSettingsOptions?.limitsPercent, "%");
  }

  onUpdateLimitVoltage(isMinVolt: boolean): void {
    console.log("Entered the \"onUpdateLimitVoltage\" function");

    var value = isMinVolt? this.minimumVoltage : this.limitVoltage;
    var numberOpt = isMinVolt? this.voltageDropSettingsOptions?.minVoltageDropLimits! : this.voltageDropSettingsOptions?.voltageDropLimits!;
    if(isNumberInputValueValid(value, numberOpt))
    {
      this.isValidLimitPercent = true;
      var actualVoltage = this.getActualSinglePhaseVoltage(isMinVolt);
      if(isMinVolt){
        this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(calcVoltageDropLimitPercent(actualVoltage, value, isMinVolt), this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
        this.limitVoltage = decimalPlaceFormatter(calcVoltageDropVoltageLimit(actualVoltage, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
        this.minimumVoltage = decimalPlaceFormatter(this.minimumVoltage, this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
      }
      else{
        this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(calcVoltageDropLimitPercent(actualVoltage, value, isMinVolt), this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
        this.minimumVoltage = decimalPlaceFormatter(calcVoltageDropMinVoltageLimit(actualVoltage, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
        this.limitVoltage = decimalPlaceFormatter(this.limitVoltage, this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
      }
      this.triggerSetVoltageDropSettingInState();
    }
    else
    {
      this.isValidLimitPercent = false;
    }
    this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
  }

  showLimitVoltageValidationError(isMinVolt: boolean): boolean {
    if(isMinVolt){
      return this.voltageDropSettingsOptions !== undefined && this.voltageDropSettingsOptions.minVoltageDropLimits.available && 
      !isNumberInputValueValid(this.minimumVoltage, this.voltageDropSettingsOptions.minVoltageDropLimits!);
    }
    else{
      return this.voltageDropSettingsOptions !== undefined && this.voltageDropSettingsOptions.voltageDropLimits.available && 
      !isNumberInputValueValid(this.limitVoltage, this.voltageDropSettingsOptions.voltageDropLimits!);
    }
  }

  limitVoltageValidationError(isMinVolt: boolean): string {
    var numberOpt = isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits : this.voltageDropSettingsOptions?.voltageDropLimits;
    var elementName =  isMinVolt ? "Minimum voltage at load terminals" : "Limit voltage";

    return numberInputValidationError(elementName, numberOpt, "V")
  }
}

