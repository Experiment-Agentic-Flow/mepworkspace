import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { CableFacade } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.facade';
import { CableEntity } from 'libs/electricaldomain/cable/data-access/src/lib/+state/cable.models';
import { EarthFaultDisconnectionTime, EarthFaultDisconnectionTimeOptions } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import { setCableDisconnectionTime, setCableMaxDisconnectionTimeMode } from '../../../../../../cable/data-access/src/lib/+state/cable.actions';
import { EarthFaultDisconnectionLimitComponent } from "../../../../../../common/feature/src/lib/components/earth-fault-disconnection-limit/earth-fault-disconnection-limit.component";
import { CableConfigurationUi } from '../cable-configuration/cable-configuration.ui';
import { CableEuroClassUi } from '../cable-euro-class/cable-euro-class.ui';
import { CableInstallationMethodUi } from '../cable-installation-method/cable-installation-method.ui';
import { CableNeutralConductorSizingUi } from '../cable-neutral-conductor-sizing/cable-neutral-conductor-sizing.ui';
import { CableTemperatureUi } from '../cable-temperature/cable-temperature.ui';
import { CableTypeUi } from '../cable-type/cable-type.ui';

@Component({
  selector: 'mep-cable-details',
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  standalone: true,
  imports: [
    CommonModule,
    CableTypeUi,
    CableEuroClassUi,
    CableNeutralConductorSizingUi,
    CableInstallationMethodUi,
    CableConfigurationUi,
    CableTemperatureUi,
    EarthFaultDisconnectionLimitComponent,
  ],
  templateUrl: './cable-details.component.html',
  styleUrls: ['./cable-details.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class CableDetailsComponent implements OnInit {
  earthFaultDisconnectionTime: EarthFaultDisconnectionTime | undefined;
  earthFaultDisconnectionTimeOptions: EarthFaultDisconnectionTimeOptions | undefined;

  constructor(private cableFacade: CableFacade, private readonly store: Store<CableEntity>) {
    this.initialize();
  }

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-cable-details');

    this.cableFacade.fetchedCable$.pipe().subscribe(cable => {
      //console.log('%cIn fetchedCable$.pipe() in mep-cable-details', 'background: black; color: LightGreen');
      if (cable !== null && cable !== undefined) {
        this.earthFaultDisconnectionTime = cable.earthFaultDisconnectionTime;
      }
    });

    this.cableFacade.fetchedEarthFaultDisconnectionTimeOptions$.pipe().subscribe(earthFaultDisconnectionTimeOpts => {
      //console.log('%cIn fetchedEarthFaultDisconnectionTimeOptions$.pipe() in mep-cable-details', 'background: black; color: LightGreen');
      if (earthFaultDisconnectionTimeOpts !== null && earthFaultDisconnectionTimeOpts !== undefined) {
        this.earthFaultDisconnectionTimeOptions = earthFaultDisconnectionTimeOpts;
      }
    });
  }

  updateMaxDisconnectionTimeMode(): void {
    console.log("Entered the \"updateMaxDisconnectionTimeMode\" function");

    //console.log("Called the \"setCableMaxDisconnectionTimeMode\" action");
    this.store!.dispatch(setCableMaxDisconnectionTimeMode({ maxDisconnectionTimeMode: this.earthFaultDisconnectionTime!.maxDisconnectionTimeMode }));
  }

  updateDisconnectionTime(): void {
    console.log("Entered the \"updateDisconnectionTime\" function");

    //console.log("Called the \"setCableDisconnectionTime\" action");
    this.store!.dispatch(setCableDisconnectionTime({ disconnectionTime: this.earthFaultDisconnectionTime!.disconnectionTime }));
  }
}