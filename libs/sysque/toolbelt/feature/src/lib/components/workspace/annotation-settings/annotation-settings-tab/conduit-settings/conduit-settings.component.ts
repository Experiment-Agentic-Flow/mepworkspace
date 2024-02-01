import { Component } from '@angular/core';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { ConduitSettingsElevationTagComponent } from './tag-options/elevation-tag/conduit-settings-elevation-tag.component';
import { ConduitSettingsItemNumberTagComponent } from './tag-options/item-number-tag/conduit-settings-item-number-tag.component';
import { ConduitSettingsSizeTagComponent } from './tag-options/size-tag/conduit-settings-size-tag.component';
import { ConduitSettingsSpoolTagComponent } from './tag-options/spool-tag/conduit-settings-spool-tag.component';

@Component({
  selector: 'sysque-conduit-settings',
  templateUrl: './conduit-settings.component.html',
  styleUrls: ['./conduit-settings.component.scss'],
})
export class ConduitSettingsComponent {
  options: SysqueOptionLineVM[] = [
    {
      title: 'Size Tag',
      content: ConduitSettingsSizeTagComponent,
      expended: true,
      enabled: true
    },
    {
      title: 'Elevation Tag',
      content: ConduitSettingsElevationTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Item Number Tag',
      content: ConduitSettingsItemNumberTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Spool Tag',
      content: ConduitSettingsSpoolTagComponent,
      expended: false,
      enabled: true
    }
  ]

  imageUrl = 'assets/img/TwoPointSaddleHandBend.png';
}
