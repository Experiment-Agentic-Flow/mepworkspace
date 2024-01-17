import { Component, Input } from '@angular/core';
import { SysqueTabModel } from '../../models/sysque-tab-model';

@Component({
  selector: 'hcworkspace-sysque-tab',
  templateUrl: './sysque-tab.component.html',
  styleUrls: ['./sysque-tab.component.scss'],
})
export class SysqueTabComponent {
  @Input() content: SysqueTabModel[] = [];
  @Input() titleClick: Function;
  
}
