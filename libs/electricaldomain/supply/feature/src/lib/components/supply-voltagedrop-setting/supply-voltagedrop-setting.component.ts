import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { FormsModule, NgModel } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { SupplyEntity, SupplyFacade, ViewSupply, fetchVoltageDropSettingsOptions, setVoltageDropSettings } from '@hcworkspace/electricaldomain/supply/data-access';
import { TranslocoDirective, TranslocoService } from '@ngneat/transloco';
import { Store } from '@ngrx/store';
import { calcVoltageDropLimitPercent, calcVoltageDropMinVoltageLimit, calcVoltageDropVoltageLimit, decimalPlaceFormatter, isNumberValid } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';
import { NumberOptions, SelectionOption, VoltageDropLimit, VoltageDropMode, VoltageDropSettings, VoltageDropSettingsOptions, VoltageDropSupplyType } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { Observable, Subscription } from 'rxjs';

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
  templateUrl: './supply-voltagedrop-setting.component.html',
  standalone: true,
  imports: [CommonModule, FormsModule, MatChipsModule, MatTableModule, TranslocoDirective],
  styleUrls: ['./supply-voltagedrop-setting.component.scss', '../../../../../../common/styles/common.styles.scss'],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})

export class SupplyVoltagedropSettingComponent implements OnInit, OnDestroy {
  static validationGroup = 'VoltageDropSettings';

  readonly limitPercentInputName: string = 'limitPercent';
  readonly limitVoltageInputName: string = 'limitVoltage';
  readonly minVoltageInputName: string = 'minVoltage';

  voltageDropSettings: VoltageDropSettings | undefined
  voltageDropSettingsOptions: VoltageDropSettingsOptions | undefined;
  nominalSinglePhaseVoltage: number | undefined;
  nom1pVoltage$: Observable<number| undefined>;
  subscriptions: Array<Subscription> = [] ;

  @Output() changeIsValidVoltageLimitPercent = new EventEmitter();
  suppressUDErrorMessage : boolean = false;

  isValidLimitPercent: boolean;
  ligtingLimitPercent: number;
  otherLimitPercent: number;
  ligtingVoltage: number;
  otherVoltage: number;
  minVoltage: number | undefined;
  limitVoltage: number | undefined;
  VoltageDropMode = VoltageDropMode;

  supply$: Observable<ViewSupply | null | undefined>;
  voltageDropSettingsOptions$: Observable<VoltageDropSettingsOptions | undefined>;
  limitsTableDataSource: LimitsPercentTable[];
  voltageDropChips: VoltageDropLimitsChip[] | null;

  stringPublicSupply: string;
  stringPrivateSupply: string;
  stringUserDefinedLimit: string;
  stringLighting: string;
  stringOther: string;

  constructor(private readonly supplyFacade: SupplyFacade, private readonly store: Store<SupplyEntity>, translocoService: TranslocoService) {
    this.isValidLimitPercent = true;
    this.ligtingLimitPercent = 0;
    this.otherLimitPercent = 0;
    this.ligtingVoltage = 0;
    this.otherVoltage = 0;
    this.voltageDropChips = null;
    this.nom1pVoltage$ = supplyFacade.nominalSinglePhaseVoltage$;

    this.initializePropertiesFromState();

    this.supply$ = supplyFacade.fetchedSupply$;
    this.voltageDropSettingsOptions$ = supplyFacade.fetchedVoltageDropSettingOptions$;
    this.limitsTableDataSource = [];
    this.voltageDropChips = [];

    this.stringPublicSupply = translocoService.translate("supply.voltageDropSetting.publicSupply");
    this.stringPrivateSupply = translocoService.translate("supply.voltageDropSetting.privateSupply");
    this.stringUserDefinedLimit = translocoService.translate("supply.voltageDropSetting.userDefinedLimit");
    this.stringLighting = translocoService.translate("supply.voltageDropSetting.lighting");
    this.stringOther = translocoService.translate("supply.voltageDropSetting.other");
  }

  ngOnInit(): void {

    this.supply$ = this.supplyFacade.fetchedSupply$;
    this.nom1pVoltage$ = this.supplyFacade.nominalSinglePhaseVoltage$;
    this.voltageDropSettingsOptions$ = this.supplyFacade.fetchedVoltageDropSettingOptions$;
    this.subscriptions.push(this.supply$.subscribe(x => this.voltageDropChips = this.generateVoltageDropChips(x?.voltageDropSettings!))); //Possible double subscription :(
    this.subscriptions.push(this.nom1pVoltage$?.subscribe(x => this.reCalculateUserDefinedVoltageDrops(x!, this.voltageDropSettings!, this.voltageDropSettingsOptions!) ));
  }

  ngOnDestroy(): void {
    if(this.subscriptions !== null && this.subscriptions.length > 0){
      while(this.subscriptions.length){
        this.subscriptions.pop()?.unsubscribe();
      }
    }
  }


  initializePropertiesFromState(): void {
    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => {
      this.voltageDropSettings = supply?.voltageDropSettings
      this.initializeCalculatedValues();
    });

    this.supplyFacade.fetchedSupply$.pipe().subscribe(supply => { this.nominalSinglePhaseVoltage = supply?.nominalSinglePhaseVoltage });

    this.supplyFacade.fetchedVoltageDropSettingOptions$.pipe().subscribe(opts => {
      this.voltageDropSettingsOptions = opts;
      this.initializeCalculatedValues();
    });

    this.voltageDropChips = [{ key: VoltageDropSupplyTypeMode.Public, name: this.stringPublicSupply, selected: this.voltageDropSettings?.supplyType == VoltageDropSupplyType.Public && this.voltageDropSettings?.voltageDropMode == VoltageDropMode.Standard },
    { key: VoltageDropSupplyTypeMode.Private, name: this.stringPrivateSupply, selected: this.voltageDropSettings?.supplyType == VoltageDropSupplyType.Private && this.voltageDropSettings?.voltageDropMode == VoltageDropMode.Standard },
    { key: VoltageDropSupplyTypeMode.UserDefined, name: this.stringUserDefinedLimit, selected: this.voltageDropSettings?.voltageDropMode == VoltageDropMode.UserDefined }];

    this.voltageDropChips.forEach(element => { console.log(element.name, element.selected) });

  }

  initializeCalculatedValues(): void {
    if ((this.limitVoltage === undefined || this.minVoltage === undefined) && this.voltageDropSettings !== undefined && this.voltageDropSettingsOptions !== undefined) {
      this.calculateUserDefinedVoltageDrops(this.voltageDropSettings, this.voltageDropSettingsOptions);
    }
  }

  generateVoltageDropChips(voltageDropSettings: VoltageDropSettings): VoltageDropLimitsChip[] {
    console.log("Generating voltage drop chips...");
    return [{ key: VoltageDropSupplyTypeMode.Public, name: this.stringPublicSupply, selected: voltageDropSettings?.supplyType == VoltageDropSupplyType.Public && voltageDropSettings?.voltageDropMode == VoltageDropMode.Standard },
    { key: VoltageDropSupplyTypeMode.Private, name: this.stringPrivateSupply, selected: voltageDropSettings?.supplyType == VoltageDropSupplyType.Private && this.voltageDropSettings?.voltageDropMode == VoltageDropMode.Standard },
    { key: VoltageDropSupplyTypeMode.UserDefined, name: this.stringUserDefinedLimit, selected: voltageDropSettings?.voltageDropMode == VoltageDropMode.UserDefined }];
  }

  updateLimitsPercentDataSource(spVoltage: number, voltageDropLimits: VoltageDropLimit[]): LimitsPercentTable[] {
    var option = voltageDropLimits.find(obj => obj.value == this.voltageDropSettings!.supplyType);
    var ligtingVoltage = calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, option?.lightingLimitPercent!);
    var otherVoltage = calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, option?.othersLimitPercent!);
    this.limitsTableDataSource = [{ limit: this.stringLighting, percentage: option?.lightingLimitPercent!, voltage: ligtingVoltage },
    { limit: this.stringOther, percentage: option?.othersLimitPercent!, voltage: otherVoltage }]

    return this.limitsTableDataSource;
  }

  onUpdateVoltageDropMode(vds: VoltageDropSettings, options: VoltageDropSettingsOptions): void {
    console.log("Entered the onUpdateVoltageDropMode");
    console.log("Called the \"fetchVoltageDropSettingsOptions\" action");
    this.calculateUserDefinedVoltageDrops(vds, options);
    this.store.dispatch(fetchVoltageDropSettingsOptions({ voltageDropSettings: vds }));
  }

  getVoltageDropModeOption(mode: VoltageDropMode): SelectionOption<VoltageDropMode> {
    return this.voltageDropSettingsOptions!.voltageDropMode.availableOptions.find(obj => obj.value == mode)!;
  }

  onAddAdditionalWiringSystems(vds: VoltageDropSettings, addDropAllowance: boolean): void {
    vds.addAdditionalDropAllowance = addDropAllowance;
    this.store.dispatch(setVoltageDropSettings({ voltageDropSettings: vds }));
  }

  triggerFetchVoltageDropSettingOption(): void {
    this.store.dispatch(fetchVoltageDropSettingsOptions({ voltageDropSettings: this.voltageDropSettings! }));
  }

  triggerSetVoltageDropSettingInState(): void {
    this.store.dispatch(setVoltageDropSettings({ voltageDropSettings: this.voltageDropSettings! }));
  }

  onUpdateSupplyType(vds: VoltageDropSettings, options: VoltageDropSettingsOptions): void {
    this.store.dispatch(setVoltageDropSettings({ voltageDropSettings: vds }));
  }

  onLimitPercentEditing(model: NgModel, options: NumberOptions): void {

    const isValid = isNumberValid(model.value, options);
 
    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      isValid,
      SupplyVoltagedropSettingComponent.validationGroup,
      model.name
    );
  }

  onLimitPercentEditComplete(vds: VoltageDropSettings, options: VoltageDropSettingsOptions): void {
    console.log("Entered the \"onUpdateLimitPercent\" function");

    this.calculateUserDefinedVoltageDrops(vds, options);
    console.log(this.isValidLimitPercent);
  }

  calculateUserDefinedVoltageDrops(vds: VoltageDropSettings, options: VoltageDropSettingsOptions): void {
    if (isNumberValid(vds.limitsPercent, options.limitsPercent)) {
      this.isValidLimitPercent = true;
      this.limitVoltage = decimalPlaceFormatter(calcVoltageDropVoltageLimit(this.nominalSinglePhaseVoltage!, vds.limitsPercent), options.voltageDropLimits.decimalPlaces);
      this.minVoltage = decimalPlaceFormatter(calcVoltageDropMinVoltageLimit(this.nominalSinglePhaseVoltage!, vds.limitsPercent), options.minVoltageDropLimits.decimalPlaces);
      vds.limitsPercent = decimalPlaceFormatter(vds.limitsPercent, options.limitsPercent.decimalPlaces);
      this.store.dispatch(setVoltageDropSettings({ voltageDropSettings: vds }));
    }
    else {
      this.isValidLimitPercent = false;
      this.limitVoltage = 0;
      this.minVoltage = 0;
    }

    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      true,
      SupplyVoltagedropSettingComponent.validationGroup,
      this.limitVoltageInputName
    );

    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      true,
      SupplyVoltagedropSettingComponent.validationGroup,
      this.minVoltageInputName
    );
  }

  reCalculateUserDefinedVoltageDrops(nom1pVoltage: number, vds: VoltageDropSettings, options: VoltageDropSettingsOptions): void {
    this.suppressUDErrorMessage = true;
    this.nominalSinglePhaseVoltage = nom1pVoltage;
    this.calculateUserDefinedVoltageDrops(vds, options);
    this.suppressUDErrorMessage = false;
  }

  getActualSinglePhaseVoltage(isMinVolt: boolean): number {
    return isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits.maxValue! : this.voltageDropSettingsOptions?.voltageDropLimits.maxValue!;
  }

  getVoltageDropValue(isMinVolt: boolean, options: VoltageDropSettingsOptions): number {
    return isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits.maxValue! : this.voltageDropSettingsOptions?.voltageDropLimits.maxValue!;
  }

  showLimitPercentValidationError(vdsLP: number, vdsOptLP: NumberOptions): boolean {
    return !isNumberValid(vdsLP, vdsOptLP);
  }

  onVoltageEditing(model: NgModel, options: NumberOptions): void {

    const isValid = isNumberValid(model.value, options);
 
    this.supplyFacade.updateConnectionAndVoltageValidationErrors(
      isValid,
      SupplyVoltagedropSettingComponent.validationGroup,
      model.name
    );
  }

  onVoltageEditComplete(isMinVolt: boolean, opts: VoltageDropSettingsOptions): void {
    console.log("Entered the \"onUpdateLimitVoltage\" function");
    this.suppressUDErrorMessage = false;
    if(this.showLimitVoltageValidationError(isMinVolt, opts)){
      return;
    }
    var value = isMinVolt ? this.minVoltage! : this.limitVoltage!;
    var numberOpt = isMinVolt ? this.voltageDropSettingsOptions?.minVoltageDropLimits! : this.voltageDropSettingsOptions?.voltageDropLimits!;
    if (isNumberValid(value, numberOpt)) {
      this.isValidLimitPercent = true;
      var actualVoltage = this.getActualSinglePhaseVoltage(isMinVolt);
      if (isMinVolt) {
        this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(calcVoltageDropLimitPercent(actualVoltage, value, isMinVolt), this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
        this.limitVoltage = decimalPlaceFormatter(calcVoltageDropVoltageLimit(actualVoltage, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
        this.minVoltage = decimalPlaceFormatter(this.minVoltage!, this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
      }
      else {
        this.voltageDropSettings!.limitsPercent = decimalPlaceFormatter(calcVoltageDropLimitPercent(actualVoltage, value, isMinVolt), this.voltageDropSettingsOptions?.limitsPercent.decimalPlaces!);
        this.minVoltage = decimalPlaceFormatter(calcVoltageDropMinVoltageLimit(actualVoltage, this.voltageDropSettings?.limitsPercent!), this.voltageDropSettingsOptions?.minVoltageDropLimits.decimalPlaces!);
        this.limitVoltage = decimalPlaceFormatter(this.limitVoltage!, this.voltageDropSettingsOptions?.voltageDropLimits.decimalPlaces!);
      }
      this.triggerSetVoltageDropSettingInState();
    }
    else {
      this.isValidLimitPercent = false;
    }
    this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
  }

  showLimitVoltageValidationError(isMinVolt: boolean, opts: VoltageDropSettingsOptions): boolean {

    if(this.suppressUDErrorMessage){
      return false;
    }

    if (isMinVolt) {
      return (opts !== undefined && opts.minVoltageDropLimits.available && 
        !isNumberValid(this.minVoltage!, opts.minVoltageDropLimits!)) || this.minVoltage === null;
    }
    else {
      return (opts !== undefined && opts.voltageDropLimits.available && 
        !isNumberValid(this.limitVoltage!, opts.voltageDropLimits!)) || this.limitVoltage === null;
    }
  }

  suppressLimitFieldErrorWhenDropModeChanged(): void {
    if (!this.isValidLimitPercent && this.voltageDropSettings!.voltageDropMode == VoltageDropMode.Standard) {
      this.isValidLimitPercent = true;
      this.changeIsValidVoltageLimitPercent.emit(this.isValidLimitPercent);
    }
  }

  onVoltageDropChipClick(chip: VoltageDropLimitsChip, vds: VoltageDropSettings, options: VoltageDropSettingsOptions): void {
    this.voltageDropChips!.forEach(element => {
      element.selected = false;
    });
    chip.selected = true;
    switch (chip.key) {
      case VoltageDropSupplyTypeMode.Private: {
        console.log("Chip selected is Private");

        vds.supplyType = VoltageDropSupplyType.Private;
        vds.voltageDropMode = VoltageDropMode.Standard;
        this.onUpdateSupplyType(vds, options);
        break;
      }
      case VoltageDropSupplyTypeMode.Public: {
        console.log("Chip selected is Public");
        vds.supplyType = VoltageDropSupplyType.Public;
        vds.voltageDropMode = VoltageDropMode.Standard;
        this.onUpdateSupplyType(vds, options);
        break;
      }
      case VoltageDropSupplyTypeMode.UserDefined: {
        console.log("Chip selected is User defined");
        vds.voltageDropMode = VoltageDropMode.UserDefined;
        this.onUpdateVoltageDropMode(vds, options);
        break;
      }
      default: {
        break;
      }
    }
  }
}