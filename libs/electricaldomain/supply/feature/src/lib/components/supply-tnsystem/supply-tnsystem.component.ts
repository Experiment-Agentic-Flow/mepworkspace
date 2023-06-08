import { Component, OnInit, Input } from '@angular/core';
import { Store } from '@ngrx/store';
import { TnEarthingSettings, TnEarthingSettingsOptions, TnEarthingSupply, SelectionOption, Phase } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { SupplyEntity, setTnEarthingSettings, calcFaultLevelByTnSupply } from '@hcworkspace/electricaldomain/supply/data-access';
import { isThreePhase } from 'libs/electricaldomain/common/data-access/src/lib/common.functions';

@Component({
  selector: 'mep-supply-tnsystem',
  templateUrl: './supply-tnsystem.component.html',
  styleUrls: ['./supply-tnsystem.component.scss'],
})
export class SupplyTnsystemComponent implements OnInit {
  constructor(private readonly store: Store<SupplyEntity>) {
    this.isCableLengthZero = false;
  }

  @Input() tnEarthingSettings: TnEarthingSettings | undefined
  @Input() tnEarthingSettingsOptions: TnEarthingSettingsOptions | undefined;
  @Input() phase: Phase | undefined;
  @Input() isValidPhase: boolean | undefined;
  @Input() isValid1pVoltage: boolean | undefined;
  @Input() isValid3pVoltage: boolean | undefined;

  Phase = Phase;
  earthingSupply = TnEarthingSupply;
  isCableLengthZero: boolean;

  ngOnInit(): void {
    Promise.resolve().then( () => {
      if(!this.tnEarthingSettingsOptions!.earthingSupply.availableOptions.some(opt => opt.available && opt.value == this.tnEarthingSettings!.earthingSupply)){
        this.tnEarthingSettings!.earthingSupply = this.phase == Phase.Three ? TnEarthingSupply.ThreePhaseLowVoltageDistributionMain : TnEarthingSupply.SinglePhaseAluminiumCable;
        this.onEarthingSupplyChange();
      }
    })

    this.defaultSelections();
    this.checkCableLengthIsZero();
  }

  defaultSelections(): void{
    if(this.phase == Phase.Three && !this.tnEarthingSettingsOptions!.cableSize.availableOptions.some(opt => opt.value == this.tnEarthingSettings!.cableSize)){
      this.tnEarthingSettings!.cableSize = this.tnEarthingSettingsOptions!.cableSize.availableOptions.find( fd => fd.available)?.value!;
    }

    if(!this.tnEarthingSettingsOptions!.cableLength.availableOptions.some(opt => opt.value == this.tnEarthingSettings!.cableLength)){
      this.tnEarthingSettings!.cableLength = this.tnEarthingSettingsOptions!.cableLength.availableOptions.find( fd => fd.available)?.value!;
    }
    
    this.triggerSetTnEarthingInState(false);
  }

  getEarthingSupplyAvailableOptions(): SelectionOption<TnEarthingSupply>[]{
    return this.tnEarthingSettingsOptions!.earthingSupply.availableOptions.filter(opt => opt.available);
  }

  onEarthingSupplyChange(): void {
    this.triggerSetTnEarthingInState(true);
    this.defaultSelections();
  }

  triggerSetTnEarthingInState(isRequiredFetchingOption: boolean): void{
    this.store.dispatch(setTnEarthingSettings({tnEarthingSettings: this.tnEarthingSettings!, phase: this.phase!, isRequiredFetchingOption: isRequiredFetchingOption}));
  }

  onUpdateCableSize(): void{
    this.triggerSetTnEarthingInState(false);
  }

  onUpdateCableLength(): void{
    this.triggerSetTnEarthingInState(false);
    this.checkCableLengthIsZero();
  }

  checkCableLengthIsZero(): void{
    this.isCableLengthZero = this.tnEarthingSettings?.cableLength! <= 0;
  }

  getEarthingModeOption(mode: TnEarthingSupply): SelectionOption<TnEarthingSupply>{
    return this.tnEarthingSettingsOptions!.earthingSupply.availableOptions.find(obj => obj.value == mode)!;
  }

  isApplyFLFromSupplyParams(): boolean{
    var isApplyBtnValid = this.isValidPhase! && this.isValid1pVoltage!

    if(isThreePhase(this.phase!)){
      isApplyBtnValid = isApplyBtnValid && this.isValid3pVoltage!;
    }

    return isApplyBtnValid;
  }

  calcFaultLevelBySupplyParams(): void {
    this.store.dispatch(calcFaultLevelByTnSupply());
  }
}
