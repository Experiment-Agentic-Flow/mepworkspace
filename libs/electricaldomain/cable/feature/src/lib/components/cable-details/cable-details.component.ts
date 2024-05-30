import { CommonModule } from '@angular/common';
import { CUSTOM_ELEMENTS_SCHEMA, Component } from '@angular/core';
import { CableConfigurationUi } from '../cable-configuration/cable-configuration.ui';
import { CableEuroClassUi } from '../cable-euro-class/cable-euro-class.ui';
import { CableInstallationMethodUi } from '../cable-installation-method/cable-installation-method.ui';
import { CableNeutralConductorSizingUi } from '../cable-neutral-conductor-sizing/cable-neutral-conductor-sizing.ui';
import { CableTemperatureUi } from '../cable-temperature/cable-temperature.ui';
import { CableTypeUi } from '../cable-type/cable-type.ui';
import { CableLengthUi } from '../cable-length/cable-length.ui';
import { CableSizeRatingUi } from '../cable-size-and-rating/cable-size-rating.ui';
import { CableComplianceRuleUi } from '../cable-compliance-rule/cable-compliance-rule.ui';
import { CableDepthOfLayUi } from '../cable-depth-of-lay/cable-depth-of-lay.ui';
import { CableSoilThermalResistivityUi } from '../cable-soil-thermal-resistivity/cable-soil-thermal-resistivity.ui';
import { CableDistanceUi } from '../cable-distance/cable-distance.ui';
import { CableCpcComponent } from '../cable-cpc/cable-cpc.component';
import { CableConduittrunkingMaterialComponent } from '../cable-conduittrunking-material/cable-conduittrunking-material.component';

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
    CableLengthUi,
    CableSizeRatingUi,
    CableComplianceRuleUi,
    CableDepthOfLayUi,
    CableSoilThermalResistivityUi,
    CableDistanceUi,
    CableCpcComponent,
    CableConduittrunkingMaterialComponent
  ],
  templateUrl: './cable-details.component.html',
  styleUrls: ['./cable-details.component.scss'],
})
export class CableDetailsComponent {}