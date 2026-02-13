import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, Signal, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AptrinsicService } from '@hcworkspace/shared/platform/gainsight/util';
import { Store } from '@ngrx/store';
import { CableFacade } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.facade';
import { CableEntity } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.models';
import { EarthFaultDisconnectionLimitComponent } from 'libs/electricaldomain/common/components/earth-fault-disconnection-limit/src/lib/earth-fault-disconnection-limit/earth-fault-disconnection-limit.component';
import { EVENT_ED_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED } from 'libs/electricaldomain/common/data-access/src/lib/common.constants';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions, MaxDisconnectionTimeMode } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { setDisconnectionTime } from '../../../../../../cable/data-access/src/lib/+state/cable.actions';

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

  private readonly aptrinsicService: AptrinsicService = inject(AptrinsicService);
  private readonly cableFacade: CableFacade = inject(CableFacade);
  private readonly store: Store<CableEntity> = inject(Store);

  constructor() {
    this.isInputEnabledSignal = this.cableFacade.inputEnabledSignal;
    this.initialize();
  }

  initialize(): void {
    //console.log('initialize in mep-cable-earth-fault-disconnection-limit-ui');

    this.cableFacade.fetchedCable$.pipe(takeUntilDestroyed()).subscribe(cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-earth-fault-disconnection-limit-ui', 'background: black; color: LightGreen');
      if (cable !== null && cable !== undefined) {
        this.earthFaultDisconnectionTime = cable.earthFaultDisconnectionTime;
      }
    });

    this.cableFacade.fetchedEarthFaultDisconnectionTimeOptions$.pipe(takeUntilDestroyed()).subscribe(earthFaultDisconnectionTimeOpts => {
      //console.log('%cIn fetchedEarthFaultDisconnectionTimeOptions$.pipe() in mep-cable-earth-fault-disconnection-limit-ui', 'background: black; color: LightGreen');
      if (earthFaultDisconnectionTimeOpts !== null && earthFaultDisconnectionTimeOpts !== undefined) {
        this.earthFaultDisconnectionTimeOptions = earthFaultDisconnectionTimeOpts;
      }
    });
  }

  updateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"updateMaxDisconnectionTimeMode\" function");

    //console.log("Called the \"setMaxDisconnectionTimeMode\" action");
    const modeValue = this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode;
    const modeName = MaxDisconnectionTimeMode[modeValue];
    this.cableFacade.updateEarthFaultDisconnectionLimit(this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode);
    this.aptrinsicService.aptrinsicTrack(EVENT_ED_EARTH_FAULT_DISCONNECTION_LIMIT_MODE_TOGGLED, { 
      ProjectId: this.cableFacade.projectIdSignal(), 
      CableId: this.cableFacade.cableIdSignal(),
      MaxDisconnectionTimeMode: modeName });
  }

  updateDisconnectionTime(): void {
    console.log("Entered the \"updateDisconnectionTime\" function");

    //console.log("Called the \"setDisconnectionTime\" action");
    this.store!.dispatch(setDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
  }
}
