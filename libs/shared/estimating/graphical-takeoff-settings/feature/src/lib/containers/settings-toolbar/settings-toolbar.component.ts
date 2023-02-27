import { Component, OnInit, Output, Input, EventEmitter } from '@angular/core';
import { SettingsSection } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';

@Component({
  selector: 'mep-settings-toolbar',
  templateUrl: './settings-toolbar.component.html',
  styleUrls: ['./settings-toolbar.component.scss'],
})
export class SettingsToolbarComponent implements OnInit {
  @Input() sections: SettingsSection[];
  @Output() settingSelected = new EventEmitter<string>();

  selectedLink:string = "";
  constructor() { }

  ngOnInit() {
  }

  selectLink(selectedLink: string) {
    console.log(selectedLink)
    this.selectedLink = selectedLink;
    this.settingSelected.emit(selectedLink);
  }
}
