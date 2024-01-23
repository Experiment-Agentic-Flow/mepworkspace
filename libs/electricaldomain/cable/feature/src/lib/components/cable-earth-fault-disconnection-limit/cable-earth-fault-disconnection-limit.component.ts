import { CommonModule } from '@angular/common';
import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatLegacyTooltipModule as MatTooltipModule } from '@angular/material/legacy-tooltip';
import { Store } from '@ngrx/store';
import { setDisconnectionTime, setMaxDisconnectionTimeMode } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.actions';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, MaxDisconnectionTimeMode } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { CableEntity } from "../../../../../data-access/src/lib/+state/cable.models";
import { MatTooltipModule } from '@angular/material/tooltip';
import { setMaxDisconnectionTimeMode, setDisconnectionTime } from "../../../../../data-access/src/lib/+state/cable.actions";

@Component({
  selector: 'mep-cable-earth-fault-disconnection-limit',
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule,
    MatIconModule,
    MatTooltipModule
  ],
  templateUrl: './cable-earth-fault-disconnection-limit.component.html',
  styleUrls: ['./cable-earth-fault-disconnection-limit.component.scss'],
  // This is needed in order to use the "custom-tooltip" from './cable-earth-fault-disconnection-limit.component.scss'
  encapsulation: ViewEncapsulation.None
})
export class CableEarthFaultDisconnectionLimitComponent implements OnInit {
  constructor(private readonly cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;
  MaxDisconnectionTimeMode = MaxDisconnectionTimeMode;

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-cable-earth-fault-disconnection-limit');

    this.cableFacade.fetchedCable$.pipe().subscribe((cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-earth-fault-disconnection-limit', 'background: black; color: LightGreen');

      if (cable !== null && cable !== undefined) {
        this.earthFaultDisconnectionTime = cable.earthFaultDisconnectionTime;
      }
    }));

    this.cableFacade.fetchedEarthFaultDisconnectionTimeOptions$.pipe().subscribe(earthFaultDisconnectionTimeOpts => {
      //console.log('%cIn fetchedEarthFaultDisconnectionTimeOptions$.pipe() in mep-cable-earth-fault-disconnection-limit', 'background: black; color: LightGreen');

      this.earthFaultDisconnectionTimeOptions = earthFaultDisconnectionTimeOpts;
    });
  }

  showEarthFaultDisconnectionLimit(): boolean {
    return this.earthFaultDisconnectionTimeOptions !== undefined &&
      this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode !== undefined && this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode.available &&
      this.earthFaultDisconnectionTimeOptions.disconnectionTime !== undefined && this.earthFaultDisconnectionTimeOptions.disconnectionTime.available;
  }

  isAuto(): boolean {
    return this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode === MaxDisconnectionTimeMode.Auto;
  }

  onUpdateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"onUpdateMaxDisconnectionTimeMode\" function");
    //console.log("earthFaultDisconnectionTime!.maxDisconnectionTimeMode: " + this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode);

    //console.log("Called the \"setMaxDisconnectionTimeMode\" action");
    this.store.dispatch(setMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode }));
  }

  onUpdateDisconnectionTime(): void {
    console.log("Entered the \"onUpdateDisconnectionTime\" function");

    //console.log("Called the \"setDisconnectionTime\" action");
    this.store.dispatch(setDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
  }
}