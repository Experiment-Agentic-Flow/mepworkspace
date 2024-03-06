import { AfterViewInit, Component, Inject, Input, OnInit } from '@angular/core';
import { SystemManagerRowVm } from '../../../models/system-manager-row-vm';

@Component({
  selector: 'system-manager-row-template',
  templateUrl: './system-manager-row-template.component.html',
  styleUrls: ['./system-manager-row-template.component.scss'],
})
export class SystemManagerRowTemplateComponent  {

 @Input() rowVm: SystemManagerRowVm;
 menuItems:string[] = ['Edit', 'Delete', 'Copy'];
  switchClick(event: any) {
    console.log('switchClick', event);
  }

  handleContextMenuItem(event: any) {
    console.log('handleContextMenuItemClick', event);
  }

}
