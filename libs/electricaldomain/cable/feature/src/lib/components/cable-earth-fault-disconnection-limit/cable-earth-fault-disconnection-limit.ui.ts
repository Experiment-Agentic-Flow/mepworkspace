import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableFacade } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.facade';
import { CableEntity } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.models';
import { EarthFaultDisconnectionLimitComponent } from 'libs/electricaldomain/common/components/earth-fault-disconnection-limit/src/lib/earth-fault-disconnection-limit/earth-fault-disconnection-limit.component';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { setDisconnectionTime, setMaxDisconnectionTimeMode } from '../../../../../../cable/data-access/src/lib/+state/cable.actions';

@Component({
    selector: 'mep-cable-earth-fault-disconnection-limit-ui',
    schemas: [CUSTOM_ELEMENTS_SCHEMA],
    imports: [
        CommonModule,
        EarthFaultDisconnectionLimitComponent
    ],
    templateUrl: './cable-earth-fault-disconnection-limit.ui.html',
    styleUrls: ['./cable-earth-fault-disconnection-limit.ui.scss', '../../../../../../common/styles/common.styles.scss']
})
export class CableEarthFaultDisconnectionLimitUiComponent {
  earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;

  isInputEnabledSignal: Signal<boolean>; 

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.isInputEnabledSignal = cableFacade.inputEnabledSignal;
    this.initialize();
  }

  initialize(): void {
    //console.log('initialize in mep-cable-earth-fault-disconnection-limit-ui');

    this.cableFacade.fetchedCable$.pipe().subscribe(cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-earth-fault-disconnection-limit-ui', 'background: black; color: LightGreen');
      if (cable !== null && cable !== undefined) {
        this.earthFaultDisconnectionTime = cable.earthFaultDisconnectionTime;
      }
    });

    this.cableFacade.fetchedEarthFaultDisconnectionTimeOptions$.pipe().subscribe(earthFaultDisconnectionTimeOpts => {
      //console.log('%cIn fetchedEarthFaultDisconnectionTimeOptions$.pipe() in mep-cable-earth-fault-disconnection-limit-ui', 'background: black; color: LightGreen');
      if (earthFaultDisconnectionTimeOpts !== null && earthFaultDisconnectionTimeOpts !== undefined) {
        this.earthFaultDisconnectionTimeOptions = earthFaultDisconnectionTimeOpts;
      }
    });
  }

  updateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"updateMaxDisconnectionTimeMode\" function");

    //console.log("Called the \"setMaxDisconnectionTimeMode\" action");
    this.store!.dispatch(setMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode }));
  }

  updateDisconnectionTime(): void {
    console.log("Entered the \"updateDisconnectionTime\" function");

    //console.log("Called the \"setDisconnectionTime\" action");
    this.store!.dispatch(setDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
  }
}