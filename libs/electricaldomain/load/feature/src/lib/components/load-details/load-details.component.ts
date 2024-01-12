import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { LoadEntity } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import { EarthFaultDisconnectionLimitComponent } from "../../../../../../common/feature/src/lib/components/earth-fault-disconnection-limit/earth-fault-disconnection-limit.component";
import { setLoadDisconnectionTime, setLoadMaxDisconnectionTimeMode } from '../../../../../../load/data-access/src/lib/+state/load.actions';
import { LoadLoadingComponent } from '../load-loading/load-loading.component';
import { LoadPhaseComponent } from "../load-phase/load-phase.component";
import { LoadTypeComponent } from "../load-type/load-type.component";

@Component({
    selector: 'mep-load-details',
    standalone: true,
    templateUrl: './load-details.component.html',
    styleUrls: ['./load-details.component.scss', '../../../../../../common/styles/common.styles.scss'],
    imports: [
        CommonModule,
        LoadTypeComponent,
        LoadLoadingComponent,
        LoadPhaseComponent,
        EarthFaultDisconnectionLimitComponent,
    ]
})
export class LoadDetailsComponent implements OnInit {
  earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;

  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.initialize();
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-details');

    this.loadFacade.fetchedLoad$.pipe().subscribe(load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-details', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.earthFaultDisconnectionTime = load.disconnection;
      }
    });

    this.loadFacade.earthFaultDisconnectionTimeOptions$.pipe().subscribe(earthFaultDisconnectionTimeOpts => {
      //console.log('%cIn earthFaultDisconnectionTimeOptions$.pipe() in mep-load-details', 'background: black; color: LightGreen');
      if (earthFaultDisconnectionTimeOpts !== null && earthFaultDisconnectionTimeOpts !== undefined) {
        this.earthFaultDisconnectionTimeOptions = earthFaultDisconnectionTimeOpts;
      }
    });
  }

  updateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"updateMaxDisconnectionTimeMode\" function");

    //console.log("Called the \"setLoadMaxDisconnectionTimeMode\" action");
    this.store!.dispatch(setLoadMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode }));
  }

  updateDisconnectionTime(): void {
    console.log("Entered the \"updateDisconnectionTime\" function");

    //console.log("Called the \"setLoadDisconnectionTime\" action");
    this.store!.dispatch(setLoadDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
  }
}
