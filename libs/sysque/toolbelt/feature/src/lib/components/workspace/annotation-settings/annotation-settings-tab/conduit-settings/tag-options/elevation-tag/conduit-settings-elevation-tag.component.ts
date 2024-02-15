import { Component } from '@angular/core';
import { SysqueCheckBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-check-box-vm';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { SysqueRadioButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-radio-button-vm';

@Component({
  selector: 'conduit-settings-sysque-elevation-tag',
  templateUrl: './conduit-settings-elevation-tag.component.html',
  styleUrls: ['./conduit-settings-elevation-tag.component.scss'],
})
export class ConduitSettingsElevationTagComponent {

  //Placement initialization
  placementLabel: string = 'Placement';
  placementPlaceholder: string = 'Default';
  placementSelectedValue: string = "";
  placementItems: string[] = [
    'Above',
    'Center',
    'Below'
  ];

  //Offset initialization
  offsetLabel: string = 'Offset';
  showOffsetSpinButtons: boolean = true;
  offsetItems: SysqueNumberBoxVM[] = [
    { label: 'X-Offset', value: 10, isMetric: true },
    { label: 'Y-Offset', value: 11, isMetric: false },
  ];

  //Occurrence initialization
  occurrenceLabel: string = 'Occurrence';
  occurrenceItems: SysqueRadioButtonVM[] = [
     {label: 'At Elevation Change', isChecked: false},
     {label: 'Upon Size or Direction Change' , isChecked: true}
  ];

  //Properties initialization
  propertiesLabel: string = 'Properties';
  propertiesItems: SysqueCheckBoxVM[] = [
    { label: 'Show Leader', isChecked: false },
    { label: 'Horizontal Text', isChecked: true },
    { label: 'Show Border', isChecked: true }
  ];

  //Ignore straights under initialization
  ignoreStraightsLabel: string = 'Ignore straights under';
  ignoreStraightsSpinButtons: boolean = true;
  ignoreStraightsItems: SysqueNumberBoxVM[] = [
    { label: '', value: 10, isMetric: false }
  ];

  //Location initialization
  locationLabel: string = 'Elevation Tag Location';
  locationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";

  //Fitting Location initialization
  fittingLocationLabel: string = 'Fitting Elevation Tag Location';
  fittingLocationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";
}
