import { Component } from '@angular/core';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { ElevationTagComponent } from './tag-options/elevation-tag/elevation-tag.component';
import { ItemNumberTagComponent } from './tag-options/item-number-tag/item-number-tag.component';
import { SizeTagComponent } from './tag-options/size-tag/size-tag.component';
import { SpoolTagComponent } from './tag-options/spool-tag/spool-tag.component';

@Component({
  selector: 'sysque-conduit-settings',
  templateUrl: './conduit-settings.component.html',
  styleUrls: ['./conduit-settings.component.scss'],
})
export class ConduitSettingsComponent {
  options: SysqueOptionLineVM[] = [
    {
      title: 'Elevation Tag',
      content: ElevationTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Item Number Tag',
      content: ItemNumberTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Size Tag',
      content: SizeTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Spool Tag',
      content: SpoolTagComponent,
      expended: false,
      enabled: true
    }
  ]

  imageUrl = 'assets/img/TwoPointSaddleHandBend.png';
}
