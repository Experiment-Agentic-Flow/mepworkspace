import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { VoltageDropMode, VoltageDropSettings, VoltageDropSettingsOptions, SelectionOption, VoltageDropSupplyType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, SupplyFacade, fetchVoltageDropSettingsOptions, setVoltageDropSettings } from '@hcworkspace/electricaldomain/supply/data-access';
import { isNumberValid, numberValidationError, calcVoltageDropLimitPercent, calcVoltageDropMinVoltageLimit, calcVoltageDropVoltageLimit, decimalPlaceFormatter } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

export enum VoltageDropSupplyTypeMode {
  Private,
  Public,
  UserDefined
}

interface VoltageDropLimitsChip {
  key: VoltageDropSupplyTypeMode;
  name: string;
  selected: boolean;
}

interface LimitsPercentTable {
  limit: string;
  percentage: number;
  voltage: number;
}

@Component({
  selector: 'mep-supply-voltagedrop-setting',
  templateUrl: './supply-voltagedrop-setting.html',
  styleUrls: ['./supply-voltagedrop-setting.scss', '../../../../../../common/styles/common.modus.scss'],
})

export class SupplyVoltagedropsettingModusComponent implements OnInit {
  constructor(private supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>) {
    this.isValidLimitPercent = true;
    this.ligtingLimitPercent = 0;
    this.otherLimitPercent = 0;
    this.ligtingVoltage = 0;
    this.otherVoltage = 0;
    this.minimumVoltage = 0;
    this.limitVoltage = 0;
    this.voltageDropChips = null;
    this.limitsTableDataSource = [];
    //this.limitsTableDataSource = [{limit: "ABC", percentage: 45, voltage: 100},{limit: "ABC", percentage: 45, voltage: 100}];

    this.initializePropertiesFromState();

  }

  voltageDropSettings: VoltageDropSettings | undefined
  voltageDropSettingsOptions: VoltageDropSettingsOptions | undefined;
  nominalSinglePhaseVoltage: number | undefined;
  limitsTableDataSource: LimitsPercentTable[];

  voltageDropChips: VoltageDropLimitsChip[] | null;

  @Output() changeIsValidVoltageLimitPercent = new EventEmitter();

  isValidLimitPercent: boolean;
  ligtingLimitPercent: number;
  otherLimitPercent: number;
  ligtingVoltage: number;
  otherVoltage: number;
  minimumVoltage: number;
  limitVoltage: number;
  VoltageDropMode = VoltageDropMode;



  //   columns = [
  //     { display: 'Name', id: 'name', width: '120px', align: 'center' },
  //     { display: 'Age', id: 'age', width: '120px' },
  //     { display: 'Contacted', id: 'contacted', width: '120px' },
  //   ];

  // john = { name: 'John', age: 25, contacted: false };
  //    jane = { name: 'Jane', age: 26, contacted: false };
  //    joe = { name: 'Joe', age: 27, contacted: true };
  //   data = [this.john, this.jane, this.joe];

  //   displayOptions = {borderless: false, rowStripe: true, size: "medium"}

  ngOnInit(): void {

    this.initializePropertiesFromState();

    this.onUpdateSupplyType();
    this.onUpdateLimitPercent();
    this.suppressLimitFieldErrorWhenDropModeChanged();

    this.updateLimitsPercentDataSource();

  }

  initializePropertiesFromState(): void {
    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => { this.voltageDropSettings = supply?.voltageDropSettings });
    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => { this.nominalSinglePhaseVoltage = supply?.nominalSinglePhaseVoltage });

    this.supplyFacade.fetchedVoltageDropSettingOptions$.pipe().subscribe(opts => this.voltageDropSettingsOptions = opts);

    this.voltageDropChips = [{ key: VoltageDropSupplyTypeMode.Public, name: "Public Supply", selected: this.voltageDropSettings?.supplyType == VoltageDropSupplyType.Public && this.voltageDropSettings?.voltageDropMode == VoltageDropMode.Standard },
    { key: VoltageDropSupplyTypeMode.Private, name: "Private Supply", selected: this.voltageDropSettings?.supplyType == VoltageDropSupplyType.Private && this.voltageDropSettings?.voltageDropMode == VoltageDropMode.Standard },
    { key: VoltageDropSupplyTypeMode.UserDefined, name: "User-defined limit", selected: this.voltageDropSettings?.voltageDropMode == VoltageDropMode.UserDefined }];

    this.voltageDropChips.forEach(element => {

      console.log(element.name, element.selected)


    });


  }

  updateLimitsPercentDataSource() : void {
    this.limitsTableDataSource = [{ limit: "Lighting", percentage: this.ligtingLimitPercent, voltage: this.ligtingVoltage },
    { limit: "Other", percentage: this.otherLimitPercent, voltage: this.otherVoltage }]
  }

  onUpdateVoltageDropMode(): void {
    console.log("Entered the onUpdateVoltageDropMode");
    console.log("Called the \"fetchVoltageDropSettingsOptions\" action");
    this.triggerSetVoltageDropSettingInState();
    this.triggerFetchVoltageDropSettingOption();
    this.suppressLimitFieldErrorWhenDropModeChanged();
  }

  getVoltageDropModeOption(mode: VoltageDropMode): SelectionOption<VoltageDropMode> {
    return this.voltageDropSettingsOptions!.voltageDropMode.availableOptions.find(obj => obj.value == mode)!;
  }

  onAddAdditionalWiringSystems(): void {
    this.triggerSetVoltageDropSettingInState();
  }

  triggerFetchVoltageDropSettingOption(): void {
    this.store.dispatch(fetchVoltageDropSettingsOptions({ voltageDropSettings: this.voltageDropSettings! }));
  }

  triggerSetVoltageDropSettingInState(): void {
    this.store.dispatch(setVoltageDropSettings({ voltageDropSettings: this.voltageDropSettings! }));
  }

  onUpdateSupplyType(): void {
    var option = this.voltageDropSettingsOptions!.supplyType.availableOptions.find(obj => obj.value == this.voltageDropSettings!.supplyType);
    this.ligtingLimitPercent = option?.lightingLimitPercent!;
    this.otherLimitPercent = option?.othersLimitPercent!;
    this.ligtingVoltage = calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, option?.lightingLimitPercent!);
    this.otherVoltage = calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, option?.othersLimitPercent!);
    this.triggerSetVoltageDropSettingInState();
    this.updateLimitsPercentDataSource();
  }

  onUpdateLimitPercent(): void {
    console.log("Entered the \"onUpdateLimitPercent\" function");
    if (isNumberValid(this.voltageDropSettings?.limitsPercent!, this.voltageDropSettingsOptions?.limitsPercent!)) {
      this.isValidLimitPercent = true;
      this.limitVoltage = decimalPlaceFormatter(calcVoltageDropVoltageLimit(this.getActualSinglePhaseVoltage(false)!, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
      this.minimumVoltage = decimalPlaceFormatter(calcVoltageDropMinVoltageLimit(this.getActualSinglePhaseVoltage(true), this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
      this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(this.voltageDropSettings!.limitsPercent, this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
      this.triggerSetVoltageDropSettingInState();
    }
    else {
      this.isValidLimitPercent = false;
    }
    console.log(this.isValidLimitPercent);
    this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
  }

  getActualSinglePhaseVoltage(isMinVolt: boolean): number {
    return isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits.maxValue! : this.voltageDropSettingsOptions?.voltageDropLimits.maxValue!;
  }

  showLimitPercentValidationError(): boolean {
    return this.voltageDropSettingsOptions !== undefined && this.voltageDropSettingsOptions.limitsPercent.available &&
      !isNumberValid(this.voltageDropSettings?.limitsPercent!, this.voltageDropSettingsOptions.limitsPercent!);
  }

  limitPercentValidationError(): string {
    return numberValidationError("Limit percent", true, "%", this.voltageDropSettingsOptions?.limitsPercent!);
  }

  onUpdateLimitVoltage(isMinVolt: boolean): void {
    console.log("Entered the \"onUpdateLimitVoltage\" function");

    var value = isMinVolt ? this.minimumVoltage : this.limitVoltage;
    var numberOpt = isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits! : this.voltageDropSettingsOptions?.voltageDropLimits!;
    if (isNumberValid(value, numberOpt)) {
      this.isValidLimitPercent = true;
      var actualVoltage = this.getActualSinglePhaseVoltage(isMinVolt);
      if (isMinVolt) {
        this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(calcVoltageDropLimitPercent(actualVoltage, value, isMinVolt), this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
        this.limitVoltage = decimalPlaceFormatter(calcVoltageDropVoltageLimit(actualVoltage, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
        this.minimumVoltage = decimalPlaceFormatter(this.minimumVoltage, this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
      }
      else {
        this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(calcVoltageDropLimitPercent(actualVoltage, value, isMinVolt), this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
        this.minimumVoltage = decimalPlaceFormatter(calcVoltageDropMinVoltageLimit(actualVoltage, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
        this.limitVoltage = decimalPlaceFormatter(this.limitVoltage, this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
      }
      this.triggerSetVoltageDropSettingInState();
    }
    else {
      this.isValidLimitPercent = false;
    }
    this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
  }

  showLimitVoltageValidationError(isMinVolt: boolean): boolean {
    if (isMinVolt) {
      return this.voltageDropSettingsOptions !== undefined && this.voltageDropSettingsOptions.minVoltageDropLimits.available &&
        !isNumberValid(this.minimumVoltage, this.voltageDropSettingsOptions.minVoltageDropLimits!);
    }
    else {
      return this.voltageDropSettingsOptions !== undefined && this.voltageDropSettingsOptions.voltageDropLimits.available &&
        !isNumberValid(this.limitVoltage, this.voltageDropSettingsOptions.voltageDropLimits!);
    }
  }

  limitVoltageValidationError(isMinVolt: boolean): string {
    var numberOpt = isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits : this.voltageDropSettingsOptions?.voltageDropLimits;
    var elementName = isMinVolt ? "Minimum voltage at load terminals" : "Limit voltage";

    return numberValidationError(elementName, true, "V", numberOpt!)
  }

  suppressLimitFieldErrorWhenDropModeChanged(): void {
    if (!this.isValidLimitPercent && this.voltageDropSettings!.voltageDropMode == VoltageDropMode.Standard) {
      this.isValidLimitPercent = true;
      this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
    }
  }

  onVoltageDropChipClick(chip: VoltageDropLimitsChip): void {
    this.voltageDropChips!.forEach(element => {
      element.selected = false;
    });
    chip.selected = true;
    switch (chip.key) {
      case VoltageDropSupplyTypeMode.Private: {
        console.log("Chip selected is Private");

        this.voltageDropSettings!.supplyType = VoltageDropSupplyType.Private;
        this.voltageDropSettings!.voltageDropMode = VoltageDropMode.Standard;
        this.onUpdateSupplyType();
        break;
      }
      case VoltageDropSupplyTypeMode.Public: {
        console.log("Chip selected is Public");
        this.voltageDropSettings!.supplyType = VoltageDropSupplyType.Public;
        this.voltageDropSettings!.voltageDropMode = VoltageDropMode.Standard;
        this.onUpdateSupplyType();
        break;
      }
      case VoltageDropSupplyTypeMode.UserDefined: {
        console.log("Chip selected is User defined");
        this.voltageDropSettings!.voltageDropMode = VoltageDropMode.UserDefined;
        this.onUpdateVoltageDropMode();
        break;
      }
      default: {
        break;
      }
    }

  }
}

