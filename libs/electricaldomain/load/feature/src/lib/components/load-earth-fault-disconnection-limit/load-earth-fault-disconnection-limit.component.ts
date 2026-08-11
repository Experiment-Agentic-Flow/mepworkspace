import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit, Signal, ChangeDetectionStrategy } from '@angular/core';
import { Store } from '@ngrx/store';
import { EarthFaultDisconnectionLimitComponent } from 'libs/electricaldomain/common/components/earth-fault-disconnection-limit/src/lib/earth-fault-disconnection-limit/earth-fault-disconnection-limit.component';
import {
  EarthFaultDisconnectionTime,
  EarthFaultDisconnectionTimeOptions,
} from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { LoadFacade } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.facade';
import { LoadEntity } from 'libs/electricaldomain/load/data-access/src/lib/+state/load.models';
import {
  setDisconnectionTime,
  setMaxDisconnectionTimeMode,
} from '../../../../../../load/data-access/src/lib/+state/load.actions';

@Component({
  selector: 'mep-load-earth-fault-disconnection-limit',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [EarthFaultDisconnectionLimitComponent],
  templateUrl: './load-earth-fault-disconnection-limit.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: [
    './load-earth-fault-disconnection-limit.component.scss',
    '../../../../../../common/styles/common.styles.scss',
  ],
})
export class LoadEarthFaultDisconnectionLimitComponent implements OnInit {
  earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;

  isInputEnabledSignal: Signal<boolean>;

  constructor(
    private loadFacade: LoadFacade,
    private readonly store: Store<LoadEntity>
  ) {
    this.isInputEnabledSignal = loadFacade.inputEnabledSignal;

    this.initialize();
  }

  ngOnInit(): void {}

  initialize(): void {
    //console.log('initialize in mep-load-earth-fault-disconnection-limit');

    this.loadFacade.fetchedLoad$.pipe().subscribe((load) => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-earth-fault-disconnection-limit', 'background: black; color: LightGreen');
      if (load !== null && load !== undefined) {
        this.earthFaultDisconnectionTime = load.disconnection;
      }
    });

    this.loadFacade.earthFaultDisconnectionTimeOptions$.pipe().subscribe((earthFaultDisconnectionTimeOpts) => {
      //console.log('%cIn earthFaultDisconnectionTimeOptions$.pipe() in mep-load-earth-fault-disconnection-limit', 'background: black; color: LightGreen');
      if (earthFaultDisconnectionTimeOpts !== null && earthFaultDisconnectionTimeOpts !== undefined) {
        this.earthFaultDisconnectionTimeOptions = earthFaultDisconnectionTimeOpts;
      }
    });
  }

  updateMaxDisconnectionTimeMode(): void {
    console.log('Entered the "updateMaxDisconnectionTimeMode" function');

    //console.log("Called the \"setMaxDisconnectionTimeMode\" action");
    this.store!.dispatch(
      setMaxDisconnectionTimeMode({
        maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode,
      })
    );
  }

  updateDisconnectionTime(): void {
    console.log('Entered the "updateDisconnectionTime" function');

    //console.log("Called the \"setDisconnectionTime\" action");
    this.store!.dispatch(
      setDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime })
    );
  }
}
