/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, Inject, Input, OnInit } from '@angular/core';
import { ISystemManagerFacade, SYSTEM_MANAGER_FACADE_TOKEN } from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';
import { SystemInfo } from 'libs/sysque/toolbelt/data-access/src/lib/domain/system-info';
import { DisplayUnit } from '../../models/annotation-settings';

@Component({
  selector: 'system-manager',
  templateUrl: './system-manager.component.html',
  styleUrls: ['./system-manager.component.scss'],
})
export class SystemManagerComponent implements OnInit {
  unitType: string = '';
  systems: SystemInfo[];
  alertType = AlertType.Warning;
  warningMessage = 'test message for system manager dialog';
  listDataSource: SystemManagerRowVm[] = [];
  @Input() title: string = 'Conduit';

  constructor(@Inject(SYSTEM_MANAGER_FACADE_TOKEN) private systemManagerFacade: ISystemManagerFacade) {}

  ngOnInit(): void {
    this.systemManagerFacade.showWindow();
    this.systemManagerFacade.getDisplayUnits();
    this.systemManagerFacade.getDisplayUnitsFromStore().subscribe((data) => {
      if(data === DisplayUnit.Imperial){
        this.unitType = 'Imperial';
      }
      else{
        this.unitType = 'Metric';
      }
    })
    this.systemManagerFacade.getVisibleInvisibleSystems(this.unitType.toUpperCase()).subscribe((response) => {
      console.log(response);
      this.systems = response;
      let dataSource: SystemManagerRowVm[] = [];
      this.systems.forEach(system => {
        dataSource.push({
          index: system.id,
          label: system.name,
          order: system.id,
          switchValue: false,
          dragButtonVisible: false,
        });
      });
      this.listDataSource = dataSource;
    })
  }

  itemRendered(e) {
    e.itemData.index = e.itemIndex;
    const dragIcon = e.itemElement.children[1];
    dragIcon.style.visibility = 'hidden';
    e.itemElement.onmouseenter = (x) => {
      dragIcon.style.visibility = 'visible';
      e.itemData.dragButtonVisible = true;
    };

    e.itemElement.onmouseleave = (x) => {
      dragIcon.style.visibility = 'hidden';
      e.itemData.dragButtonVisible = false;
    };
  }
}
