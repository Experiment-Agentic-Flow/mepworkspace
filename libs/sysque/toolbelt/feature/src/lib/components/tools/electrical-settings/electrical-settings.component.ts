import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ElectricalSettingsInfo } from '../../../models/electrical-settings-model';

@Component({
  selector: 'sysque-electrical-settings',
  templateUrl: './electrical-settings.component.html',
  styleUrls: ['./electrical-settings.component.scss'],
})
export class ElectricalSettingsComponent {
  @Input() data: ElectricalSettingsInfo;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Output() close = new EventEmitter();
  switchOptions = [
    'Enable Tool Tips',
    'Enable Worksharing Alerts',
    'Edit and Delete in Add Fittings view only'
  ]
  descriptionOptions = [
    'Image Description',
    'Alternate Description'
  ]
  numberOptions = [
    'Fitting Rotation Angle Increment(degrees)',
    'SysQue Connect Size(inches)'
  ]
  tabs = [
    {
      id: 'Keyboard Shortcuts',
      active: true,
      label: 'Keyboard Shortcuts',
    },
    {
      id: 'Preferences',
      label: 'Preferences',
      active: false,
    },
    
  ];
  activeTab: string = 'Keyboard Shortcuts';
  items = [
    { label: 'Item 1', value1: '', value2: '', value3: '' },
    { label: 'Item 2', value1: '', value2: '', value3: '' },
    { label: 'Item 3', value1: '', value2: '', value3: '' },
    { label: 'am 3', value1: '', value2: '', value3: '' },
    { label: 'Itbm 3', value1: '', value2: '', value3: '' },
    { label: 'Ivm 3', value1: '', value2: '', value3: '' },
    { label: 'Itd 3', value1: '', value2: '', value3: '' },
    { label: 'Ita 3', value1: '', value2: '', value3: '' },
    { label: 'Itef3', value1: '', value2: '', value3: '' },
    { label: 'Isd 3', value1: '', value2: '', value3: '' },
    { label: 'tgc3', value1: '', value2: '', value3: '' },
    { label: 'Itwam 3', value1: '', value2: '', value3: '' },
  ];
  options: string[] = ['Option 1', 'Option 2', 'Option 3'];

  closeWindow() {
    this.visible = false;
    this.close.emit();    
  }

  public onTabChange(event) {
    this.activeTab = event.detail;
  }
}
