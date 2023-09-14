import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableEntity, EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, MaxDisconnectionTimeMode } from "../../../../../data-access/src/lib/+state/cable.models";
import { CommonModule } from '@angular/common';
import { CableFacade } from "../../../../../data-access/src/lib/+state/cable.facade";
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'mep-cable-earth-fault-disconnection-limit',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cable-earth-fault-disconnection-limit.component.html',
  styleUrls: ['./cable-earth-fault-disconnection-limit.component.scss'],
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
      this.earthFaultDisconnectionTimeOptions.maxDisconnectionTimeMode.available &&
      this.earthFaultDisconnectionTimeOptions.disconnectionTime.available;
  }

  onUpdateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"onUpdateMaxDisconnectionTimeMode\" function");
    //console.log("earthFaultDisconnectionTime!.maxDisconnectionTimeMode: " + this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode);

    // console.log("Called the \"setSizeIsAuto\" action");
    // this.store.dispatch(setSizeIsAuto({ sizeIsAuto: this.size!.isAuto}));
  }
}
