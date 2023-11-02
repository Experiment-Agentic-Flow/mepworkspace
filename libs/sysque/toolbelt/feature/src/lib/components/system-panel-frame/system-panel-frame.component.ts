import { Component } from '@angular/core';
import { CheckBoxConfig } from '../../../../../../shared/ui/src/lib/models/check-box-config';
import { ContextMenuComponent } from '../context-menu/context-menu.component';
import { NavigationExtras, Router } from '@angular/router';
import { SelectSystemComponent } from '../select-system/select-system.component';

@Component({
  selector: 'hcworkspace-system-panel-frame',
  templateUrl: './system-panel-frame.component.html',
  styleUrls: ['./system-panel-frame.component.scss'],
})
export class SystemPanelFrameComponent {
  isPanelSystem = true;
  tests = ['test1', 'test2', 'test3', 'test4', 'test5', 'test6', 'test7', 'test8'];
  showAddFittingBtn = false;
  //as sample data
  checkBoxConfigs: CheckBoxConfig[] = [
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('22', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
    CheckBoxConfig.create('1', false),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('11', true),
    CheckBoxConfig.create('12', false),
    CheckBoxConfig.create('10', true),
    CheckBoxConfig.create('7', true),
  ];

  system: string = '';

  constructor(private router: Router) {}

  onValueChanged(e: any) {
    this.isPanelSystem = !this.isPanelSystem;
    this.showAddFittingBtn = true;
    this.system = e.value;
  }

  handleContextMenuItem(item: string) {
    switch (item) {

      case 'Create System':
        this.router.navigate(['dialog', 'create-system-dialog']);
        break;
      case 'Rename System':
        this.router.navigate(['dialog', 'rename-system-dialog']);
        break;

      case 'Remove System':
        this.router.navigate(['dialog', 'remove-system-dialog']);
        break;

      default:
        break;
    }
  }
}
