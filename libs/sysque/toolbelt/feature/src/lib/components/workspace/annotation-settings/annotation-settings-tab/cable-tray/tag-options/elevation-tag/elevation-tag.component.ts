import { Component } from '@angular/core';
import { SysqueCheckBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-check-box-vm';
import { SysqueNumberBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-number-box-vm';
import { SysqueRadioButtonVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-radio-button-vm';

@Component({
  selector: 'sysque-elevation-tag',
  templateUrl: './elevation-tag.component.html',
  styleUrls: ['./elevation-tag.component.scss'],
})
export class ElevationTagComponent {
  dropdownLabel: string = 'Placement';
  placeholder: string = 'Default';
  selectedValue: string = "";
  dropdownItems: string[] = [
    'Above',
    'Center',
    'Below'
  ];

  offsetLabel: string = 'Offset';
  showOffsetSpinButtons: boolean = true;
  offsetItems: SysqueNumberBoxVM[] = [
    { label: 'X-Offset', value: 10, isMetric: true },
    { label: 'Y-Offset', value: 11, isMetric: false },
  ];

  ignoreStraightsLabel: string = 'Ignore straights under';
  ignoreStraightsSpinButtons: boolean = true;
  ignoreStraightsItems: SysqueNumberBoxVM[] = [
    { label: '', value: 10, isMetric: false }
  ];

  occurenceLabel: string = 'Occurence';
  occurenceItems: SysqueRadioButtonVM[] = [
     {label: 'At Elevation Change', isChecked: false},
     {label: 'Upon Size or Direction Change' , isChecked: true}
  ];

  propertiesLabel: string = 'Properties';
  propertiesItems: SysqueCheckBoxVM[] = [
    { label: 'Show Leader', isChecked: false },
    { label: 'Horizontal Text', isChecked: true },
    { label: 'Show Border', isChecked: true }
  ];

  locationLabel: string = 'Elevation Tag Location';
  locationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";

  fittingLocationLabel: string = 'Fitting Elevation Tag Location';
  fittingLocationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";
}
