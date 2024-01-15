import { CUSTOM_ELEMENTS_SCHEMA, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CableTypeUi } from '../cable-type/cable-type.ui';
import { CableEuroClassUi } from '../cable-euro-class/cable-euro-class.ui';
import { CableNeutralConductorSizingUi } from '../cable-neutral-conductor-sizing/cable-neutral-conductor-sizing.ui';
import { CableInstallationMethodUi } from '../cable-installation-method/cable-installation-method.ui';
import { CableConfigurationUi } from '../cable-configuration/cable-configuration.ui';
import { CableTemperatureUi } from '../cable-temperature/cable-temperature.ui';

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
    CableTemperatureUi
  ],
  templateUrl: './cable-details.component.html',
  styleUrls: ['./cable-details.component.scss'],
})
export class CableDetailsComponent implements OnInit{
  ngOnInit(): void {
    
  }
}
