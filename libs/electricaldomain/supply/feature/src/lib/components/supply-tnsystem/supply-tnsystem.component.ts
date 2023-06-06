import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Store } from '@ngrx/store';
import { TnEarthingSettings, TnEarthingSettingsOptions, TnEarthingSupply, SelectionOptions,  SelectionOption, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, SupplyOptions, fetchTnEarthingSettingsOptions, setTnEarthingSettings } from '@hcworkspace/electricaldomain/supply/data-access';

@Component({
  selector: 'mep-supply-tnsystem',
  templateUrl: './supply-tnsystem.component.html',
  styleUrls: ['./supply-tnsystem.component.scss'],
})
export class SupplyTnsystemComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isValidCableSize = true;
    this.isValidCableLength = true;
    this.isValidEarthingSupply = true;
    this.isCableLengthZero = false;
  }

  @Input() tnEarthingSettings: TnEarthingSettings | undefined
  @Input() tnEarthingSettingsOptions: TnEarthingSettingsOptions | undefined;
  @Input() phase: Phase | undefined;
  @Input() isPhaseChanged: boolean | undefined;
  @Output() isValidTnSystem = new EventEmitter();

  Phase = Phase;
  defaultCableSize = 95;
  defaultCableLength = 10;
  earthingSupply = TnEarthingSupply;

  isValidCableSize: boolean;
  isValidCableLength: boolean;
  isValidEarthingSupply: boolean;
  isCableLengthZero: boolean;

  ngOnInit(): void {
    console.log("Phase Changed : "+this.isPhaseChanged);
    if(!this.tnEarthingSettingsOptions!.earthingSupply.availableOptions.some(opt => opt.available && opt.value == this.tnEarthingSettings!.earthingSupply)){
      if(this.isPhaseChanged){
        this.tnEarthingSettings!.earthingSupply = this.phase == Phase.Three ? TnEarthingSupply.ThreePhaseLowVoltageDistributionMain : TnEarthingSupply.SinglePhaseAluminiumCable;
        this.onEarthingSupplyChange();
      }
      else{
        this.isValidEarthingSupply = false;
      }
    }

    if(this.isPhaseChanged){
      this.defaultSelections();
    }
    else{
      if(this.phase == Phase.Three && !this.tnEarthingSettingsOptions!.cableSize.availableOptions.some(opt => opt.value == this.tnEarthingSettings!.cableSize))
        this.isValidCableSize = false;

      if(!this.tnEarthingSettingsOptions!.cableLength.availableOptions.some(opt => opt.value == this.tnEarthingSettings!.cableLength))
        this.isValidCableLength = false;
    }
    this.formValidEmitter();
  }

  formValidEmitter(): void{
    this.isValidTnSystem.emit(this.isValidEarthingSupply && this.isValidCableSize && this.isValidCableLength);
  }

  defaultSelections(): void{
    if(this.phase == Phase.Three && !this.tnEarthingSettingsOptions!.cableSize.availableOptions.some(opt => opt.value == this.tnEarthingSettings!.cableSize))
    this.tnEarthingSettings!.cableSize = this.defaultCableSize;

    if(!this.tnEarthingSettingsOptions!.cableLength.availableOptions.some(opt => opt.value == this.tnEarthingSettings!.cableLength))
      this.tnEarthingSettings!.cableLength = this.defaultCableLength;
    
    this.triggerSetTnEarthingInState();
  }

  getEarthingSupplyAvailableOptions(): SelectionOption<TnEarthingSupply>[]{
    return this.tnEarthingSettingsOptions!.earthingSupply.availableOptions.filter(opt => opt.available);
  }

  onEarthingSupplyChange(): void {
    this.isValidEarthingSupply = true;
    this.isValidCableSize = true;
    this.isValidCableLength = true;
    this.triggerSetTnEarthingInState();
    if(this.phase == Phase.Three){
      this.triggerFetchTnEarthingOption();
      this.defaultSelections();
    }
    this.formValidEmitter();
  }

  triggerFetchTnEarthingOption(): void{
    this.store.dispatch(fetchTnEarthingSettingsOptions({tnEarthingSettings: this.tnEarthingSettings!, phase: this.phase!}));
  }

  triggerSetTnEarthingInState(): void{
    this.store.dispatch(setTnEarthingSettings({tnEarthingSettings: this.tnEarthingSettings!}));
  }

  onUpdateCableSize(): void{
    this.isValidCableSize = true;
    this.triggerSetTnEarthingInState();
    this.formValidEmitter();
  }

  onUpdateCableLength(): void{
    this.isValidCableLength = true;
    this.triggerSetTnEarthingInState();
    this.isCableLengthZero = this.tnEarthingSettings?.cableLength! <= 0;
    this.formValidEmitter();
  }

  getEarthingModeOption(mode: TnEarthingSupply): SelectionOption<TnEarthingSupply>{
    return this.tnEarthingSettingsOptions!.earthingSupply.availableOptions.find(obj => obj.value == mode)!;
  }

  cableSizeInvalidError(): string {
    var cableSizeError = "The " + this.tnEarthingSettings?.cableSize + " cable size is not present in the list of available cable size (";

    this.tnEarthingSettingsOptions?.cableSize.availableOptions.forEach((opt) => {
      if(opt.available)
        cableSizeError += opt.displayValue + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase option)
    cableSizeError = cableSizeError.slice(0,-2);
    cableSizeError += ")."

    return cableSizeError;
  }

  cableLengthInvalidError(): string {
    var cableLengthError = "The " + this.tnEarthingSettings?.cableLength + " cable length is not present in the list of available cable length (";

    this.tnEarthingSettingsOptions?.cableLength.availableOptions.forEach((opt) => {
      if(opt.available)
        cableLengthError += opt.displayValue + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase option)
    cableLengthError = cableLengthError.slice(0,-2);
    cableLengthError += ")."

    return cableLengthError;
  }

  earthingSupplyModeValidationError(): string {
    var earthingSupplyModeInValidationError = "The supply cable mode is not present in the list of available supply cable mode options (";

    this.tnEarthingSettingsOptions?.earthingSupply.availableOptions.forEach((option) => {
      if(option.available)
        earthingSupplyModeInValidationError += option.displayValue! + ", "
    });

    // Removes the last 2 characters of the string (in our case a useles comma symbol and space after the last available phase conductor sizing mode option)
    earthingSupplyModeInValidationError = earthingSupplyModeInValidationError.slice(0,-2);
    earthingSupplyModeInValidationError += ")."

    return earthingSupplyModeInValidationError;
  }
}
