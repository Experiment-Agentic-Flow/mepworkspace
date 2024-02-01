import { Component } from '@angular/core';
import { SysqueOptionLineVM } from 'libs/sysque/shared/ui/src/lib/models/sysque-option-line-vm';
import { CableTrayElevationTagComponent } from './tag-options/elevation-tag/cable-tray-elevation-tag.component';
import { CableTrayItemNumberTagComponent } from './tag-options/item-number-tag/cable-tray-item-number-tag.component';
import { CableTraySizeTagComponent } from './tag-options/size-tag/cable-tray-size-tag.component';
import { CableTraySpoolTagComponent } from './tag-options/spool-tag/cable-tray-spool-tag.component';

@Component({
  selector: 'sysque-cable-tray',
  templateUrl: './cable-tray.component.html',
  styleUrls: ['./cable-tray.component.scss'],
})
export class CableTrayComponent {

  options: SysqueOptionLineVM[] = [
    {
      title: 'Size Tag',
      content: CableTraySizeTagComponent,
      expended: true,
      enabled: true
    },
    {
      title: 'Elevation Tag',
      content: CableTrayElevationTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Item Number Tag',
      content: CableTrayItemNumberTagComponent,
      expended: false,
      enabled: true
    },
    {
      title: 'Spool Tag',
      content: CableTraySpoolTagComponent,
      expended: false,
      enabled: true
    }
  ]

  imageUrl = 'assets/img/TwoPointSaddleHandBend.png';
}
