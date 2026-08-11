import { Component, OnInit, Output, Input, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { SettingsSection } from '@hcworkspace/shared/estimating/user-company-settings/model';

@Component({
  selector: 'mep-settings-toolbar',
  templateUrl: './settings-toolbar.component.html',
  styleUrls: ['./settings-toolbar.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SettingsToolbarComponent implements OnInit {
  @Input() sections: SettingsSection[];
  @Input() selectedSetting: string;
  @Output() selectedSettingEmitter = new EventEmitter<string>();

  constructor() {}

  ngOnInit() {}

  selectLink(selectedLink: string) {
    this.selectedSetting = selectedLink;
    this.selectedSettingEmitter.emit(selectedLink);
  }
}
