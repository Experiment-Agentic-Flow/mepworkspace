import { Component } from '@angular/core';
import { SysqueCheckBoxVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-check-box-vm';

@Component({
  selector: 'conduit-settings-sysque-item-number-tag',
  templateUrl: './conduit-settings-item-number-tag.component.html',
  styleUrls: ['./conduit-settings-item-number-tag.component.scss'],
})
export class ConduitSettingsItemNumberTagComponent { 

  //Placement initialization
  placementLabel: string = 'Placement';
  placementPlaceholder: string = 'Default';
  placementSelectedValue: string = "";
  placementItems: string[] = [
    'Above',
    'Center',
    'Below'
  ];

  //Properties initialization
  propertiesLabel: string = 'Properties';
  propertiesItems: SysqueCheckBoxVM[] = [
    { label: 'Show Leader', isChecked: false },
    { label: 'Horizontal Text', isChecked: true },
    { label: 'Show Border', isChecked: true }
  ];

  //Location initialization
  locationLabel: string = 'Item Number Tag Location';
  locationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";

  //Fitting location initialization
  fittingLocationLabel: string = 'Fitting Item Number Tag Location';
  fittingLocationPlaceholder: string = "C:\\ProgramData\\Building Data\\Support";
}
