import { CommonModule } from '@angular/common';
import { Component, Input, OnChanges, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { MatSelectModule } from '@angular/material/select';
import { Store } from '@ngrx/store';
import { setCableDisconnectionTime, setCableMaxDisconnectionTimeMode } from '../../../../../../cable/data-access/src/lib/+state/cable.actions';
import { setLoadDisconnectionTime, setLoadMaxDisconnectionTimeMode } from '../../../../../../load/data-access/src/lib/+state/load.actions';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, MaxDisconnectionTimeMode, StoreType } from '../../../../../data-access/src/lib/common.models';

@Component({
  selector: 'mep-earth-fault-disconnection-limit',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatTooltipModule,
    MatChipsModule,
    MatSelectModule,
    MatInputModule,
  ],
  templateUrl: './earth-fault-disconnection-limit.component.html',
  styleUrls: ['./earth-fault-disconnection-limit.component.scss', '../../../../../styles/common.styles.scss'],
  // This is needed in order to use the "custom-tooltip" from './cable-earth-fault-disconnection-limit.component.scss'
  encapsulation: ViewEncapsulation.None,
})
export class EarthFaultDisconnectionLimitComponent implements OnInit, OnChanges  {

  @Input() storeType: StoreType | undefined;
  @Input() store: Store | undefined;
  @Input() earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  @Input() earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;
  MaxDisconnectionTimeMode = MaxDisconnectionTimeMode;

  constructor() { }

  ngOnInit(): void {}
  
  ngOnChanges(): void {
    if (this.earthFaultDisconnectionTime !== undefined) {
      this.chipAuto.selected = this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto;
      //console.log("this.chipAuto.selected: " + this.chipAuto.selected);
      
      this.chipFixed.selected = this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Fixed;
      //console.log("this.chipFixed.selected: " + this.chipFixed.selected);
    }
  }

  //
  // "Show" region
  //

  showEarthFaultDisconnectionLimit(): boolean {
    return this.earthFaultDisconnectionTimeOptions !== undefined &&
      this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode !== undefined && this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode.available &&
      this.earthFaultDisconnectionTimeOptions.disconnectionTime !== undefined && this.earthFaultDisconnectionTimeOptions.disconnectionTime.available;
  }

  showEarthFaultTable(): boolean {
    return this.storeType === StoreType.LoadEntity;
  }
  
  showEarthFaultDisconnectionLimitInfo(): boolean {
    return this.earthFaultDisconnectionTimeOptions !== undefined &&
      this.earthFaultDisconnectionTimeOptions.earthFaultDisconnectionLimitInfo !== undefined &&
      this.earthFaultDisconnectionTimeOptions.earthFaultDisconnectionLimitInfo !== null &&
      this.earthFaultDisconnectionTimeOptions.earthFaultDisconnectionLimitInfo != "";
  }

  //
  // "MaxDisconnectionTimeMode" region
  //

  chipAuto = {selected: true, name: 'Auto'};
  chipFixed = {selected: true, name: 'Fixed'}

  onClickAuto(): void {
    console.log("Auto chip clicked");

    this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode = MaxDisconnectionTimeMode.Auto;

    this.chipAuto.selected = true;
    this.chipFixed.selected = false;

    this.updateMaxDisconnectionTimeMode();
  }

  onClickFixed(): void {
    console.log("Fixed chip clicked");
    this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode = MaxDisconnectionTimeMode.Fixed;

    this.chipFixed.selected = true;
    this.chipAuto.selected = false;

    console.log("this.chipAuto.selected: " + this.chipAuto.selected);
    console.log("this.chipFixed.selected: " + this.chipFixed.selected);

    this.updateMaxDisconnectionTimeMode();
  }

  updateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"onUpdateMaxDisconnectionTimeMode\" function");
    //console.log("earthFaultDisconnectionTime!.maxDisconnectionTimeMode: " + this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode);

    if (this.storeType === StoreType.CableEntity) {
      //console.log("Called the \"setCableMaxDisconnectionTimeMode\" action");
      this.store!.dispatch(setCableMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode }));
    }
    else if (this.storeType === StoreType.LoadEntity) {
      //console.log("Called the \"setLoadMaxDisconnectionTimeMode\" action");
      this.store!.dispatch(setLoadMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode }));
    }
  }

  isAuto(): boolean {
    return this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto;
  }

  //
  // "DisconnectionTime" region
  //

  onUpdateDisconnectionTime(): void {
    console.log("Entered the \"onUpdateDisconnectionTime\" function");

    if (this.storeType === StoreType.CableEntity) {
      //console.log("Called the \"setCableDisconnectionTime\" action");
      this.store!.dispatch(setCableDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
    }
    else if (this.storeType === StoreType.LoadEntity) {
      //console.log("Called the \"setLoadDisconnectionTime\" action");
      this.store!.dispatch(setLoadDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
    }
  }

  //
  // "Strings" region
  //

  getStringEarthFaultDisconnectionLimit(): string {
    // en string
    return "Earth Fault Disconnection Limit";

    // nl string
    //return "Grenswaarde voor afschakeling wegens aardlekstroom";
  }

  getStringAuto(): string {
    return this.earthFaultDisconnectionTimeOptions!.maxDisconnectionTimeMode.availableOptions[0].displayValue!;
  }
  
  getStringFixed(): string {
    return this.earthFaultDisconnectionTimeOptions!.maxDisconnectionTimeMode.availableOptions[1].displayValue!;
  }

  getStringEarthFaultTable(): string {
    // en string
    return "Table 41.1";

    // nl string
    //return "Tabel 41.1";
  }
}