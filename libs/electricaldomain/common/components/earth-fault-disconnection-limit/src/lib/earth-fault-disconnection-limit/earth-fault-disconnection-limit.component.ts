import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { MatSelectModule } from '@angular/material/select';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, MaxDisconnectionTimeMode } from '../../../../../data-access/src/lib/common.models';

@Component({
  selector: "mep-earth-fault-disconnection-limit",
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
export class EarthFaultDisconnectionLimitComponent  implements OnInit, OnChanges {
  @Input() earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  @Input() earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;
  @Input() showEarthFaultTable: boolean | undefined;

  @Output() updateMaxDisconnectionTimeMode = new EventEmitter();
  @Output() updateDisconnectionTime = new EventEmitter();

  MaxDisconnectionTimeMode = MaxDisconnectionTimeMode;

  constructor() { }

  ngOnInit(): void { }

  ngOnChanges(): void {
    this.initialiseMaxDisconnectionTimeMode();
  }

  //
  // "Show" region
  //

  showEarthFaultDisconnectionLimit(): boolean {
    return this.earthFaultDisconnectionTimeOptions !== undefined &&
      this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode !== undefined && this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode.available &&
      this.earthFaultDisconnectionTimeOptions.disconnectionTime !== undefined && this.earthFaultDisconnectionTimeOptions.disconnectionTime.available;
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

  chipAuto = { selected: false, name: 'Auto' };
  chipFixed = { selected: false, name: 'Fixed' }

  initialiseMaxDisconnectionTimeMode(): void {
    // This if clause is entered only once when the component is initialised
    // (at initialization of the component both "this.chipAuto.selected" and "this.chipFixed.selected" are false).
    if (this.earthFaultDisconnectionTime !== undefined && !this.chipAuto.selected && !this.chipFixed.selected) {
      this.chipAuto.selected = this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto;
      //console.log("this.chipAuto.selected: " + this.chipAuto.selected);

      this.chipFixed.selected = this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Fixed;
      //console.log("this.chipFixed.selected: " + this.chipFixed.selected);
    }
  }

  onClickAuto(): void {
    console.log("Auto chip clicked");
    this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode = MaxDisconnectionTimeMode.Auto;

    this.chipAuto.selected = true;
    this.chipFixed.selected = false;

    this.updateMaxDisconnectionTimeMode.emit();
  }

  onClickFixed(): void {
    console.log("Fixed chip clicked");
    this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode = MaxDisconnectionTimeMode.Fixed;

    this.chipFixed.selected = true;
    this.chipAuto.selected = false;

    this.updateMaxDisconnectionTimeMode.emit();
  }

  isAuto(): boolean {
    return this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto;
  }

  //
  // "DisconnectionTime" region
  //

  onUpdateDisconnectionTime(): void {
    console.log("Entered the \"onUpdateDisconnectionTime\" function");
    this.updateDisconnectionTime.emit();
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
