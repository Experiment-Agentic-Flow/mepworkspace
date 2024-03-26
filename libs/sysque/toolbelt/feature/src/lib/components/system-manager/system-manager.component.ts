/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output } from '@angular/core';
import {
  ISystemManagerFacade,
  SYSTEM_MANAGER_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';
import { SystemManagerSystemsType } from '../../models/system-manager-systems';
import { ContainmentTypes } from '../../../../../../shared/ui/src/lib/enums/containment-items';
import { SystemManagerInfo } from '../../models/system-manager-model';
import { GlobalConstants } from '../../constants/global-constants';

// This component contains the implementation of the System Manager dialog
@Component({
  selector: 'system-manager',
  templateUrl: './system-manager.component.html',
  styleUrls: ['./system-manager.component.scss'],
})
export class SystemManagerComponent implements OnInit {
  @Input() data: SystemManagerInfo;
  @Input() visible: boolean;
  @Input() applicationTitle: string;
  @Input() componentTitle: string;
  @Input() width: number;
  @Input() height: number;
  @Input() dragEnabled: boolean;
  @Input() hideOnOutsideClick: boolean;
  @Input() showCloseButton: boolean;
  @Output() close = new EventEmitter();
  public systemsChecked: string[] = [];
  public isChecked = false;
  public exportButtonClicked = false;
  public title = GlobalConstants.AllSystemKey;
  public specificItems = false;
  public specificMenuSystems: SystemManagerRowVm[] = [];
  public alertType = AlertType.Warning;
  public warningMessage = '';
  public visibleInvisibleSystems: SystemManagerRowVm[] = [];
  public menuItems: SystemManagerSystemsType[] = [];

  constructor(@Inject(SYSTEM_MANAGER_FACADE_TOKEN) private systemManagerFacade: ISystemManagerFacade) {}

  ngOnInit(): void {
    this.systemManagerFacade.showWindow();

    // Call the facade to make a request to backend to take the information needed for visible&invisible systems from XML file
    this.systemManagerFacade.getVisibleInvisibleSystems().subscribe((response) => {
      let dataSource: SystemManagerRowVm[] = [];
      let countRow = 0;
      response.forEach((system) => {
        dataSource.push({
          index: countRow.toString(),
          label: system.name,
          order: system.id,
          switchValue: system.inVisibility === 'true',
          shape: system.systemShape,
        });
        countRow += 1;
      });
      this.visibleInvisibleSystems = dataSource;
    });

    // Get the menu items for the left panel
    this.getShapes();
  }

  public handleItemClick(event: { itemData: { name: string } }): void {
    // This will handle the event click of an item from the left panel
    let temporaryMenuSystems: SystemManagerRowVm[] = [];

    // If the item clicked is 'All systems' I will change the title of the right panel container and will set the specificItems flag to false
    if (event.itemData.name === GlobalConstants.AllSystemKey) {
      this.title = GlobalConstants.AllSystemKey;
      this.specificItems = false;
      return;
    }

    // For the rest of the items I created a temporary object that will contain all of the systems that have the system shape equal to item name clicked
    this.title = event.itemData.name;

    // Based on this flag, in the html, I will set the dataSource to 'visibleInvisibleSystems' or 'specificMenuSystems'
    this.specificItems = true;
    this.visibleInvisibleSystems.forEach((system) => {
      // If the item clicked name is 'Containment' I will check if the system shape is in ContainmentTypes enum
      if (
        event.itemData.name === system.shape ||
        (event.itemData.name === GlobalConstants.ContainmentKey &&
          Object.values(ContainmentTypes).includes(system.shape as ContainmentTypes))
      ) {
        this.pushToTemporaryMenuSystems(temporaryMenuSystems, system);
      }
    });

    this.specificMenuSystems = temporaryMenuSystems;
  }

  public handleSubItemClick(event: Event, item: string): void {
    // This will handle the event click of a sub item of an item from the left panel
    let temporaryMenuSystems: SystemManagerRowVm[] = [];

    // This was added to prevent the propagation to handleItemClick method too, when a subItem is clicked
    event.stopPropagation();

    this.title = item;

    // Based on this flag, in the html, I will set the dataSource to 'visibleInvisibleSystems' or 'specificMenuSystems'
    this.specificItems = true;
    this.visibleInvisibleSystems.forEach((system) => {
      if (item === system.shape) {
        this.pushToTemporaryMenuSystems(temporaryMenuSystems, system);
      }
    });

    this.specificMenuSystems = temporaryMenuSystems;
  }

  public onRowCheckedChange(systemChecked: string): void {
    this.systemsChecked.push(systemChecked);
  }

  public onExportClick(): void {
    // Check if the export button is clicked for the first time
    if (!this.exportButtonClicked) {
      this.exportButtonClicked = true;
    }

    // TO-DO Add the logic to export button clicked in the next PR
  }

  public onCancelRequestClick(): void {
    this.exportButtonClicked = false;
  }

  public onCheckboxChange(event: Event): void {
    this.isChecked = (event.target as HTMLInputElement).checked;
  }

  public closeWindow(): void {
    // Method used to emit the close event
    this.close.emit();
  }

  public getShapes(): void {
    // This method is used to get the shapes for the left panel
    const itemMap = new Map<string, SystemManagerSystemsType>();

    // I add the option 'All system' as we will always have this option that it's not based of the system shape
    this.menuItems.push(new SystemManagerSystemsType(GlobalConstants.AllSystemKey));
    itemMap.set(GlobalConstants.AllSystemKey, this.menuItems[0]);

    // Take each system from the 'visibleInvisibleSystems' object to check the system shape and push it to menuItems
    this.visibleInvisibleSystems.forEach((system) => {
      // First we check that the system shape is not already in the menuItems
      if (!itemMap.has(system.shape)) {
        // If one of the Containment types is found, then we add the shape as a sub item in the Containment menu item
        if (Object.values(ContainmentTypes).includes(system.shape as ContainmentTypes)) {
          if (!itemMap.has(GlobalConstants.ContainmentKey)) {
            const newItem = new SystemManagerSystemsType(GlobalConstants.ContainmentKey, system.shape, true);
            this.menuItems.push(newItem);
            itemMap.set(GlobalConstants.ContainmentKey, newItem);
          } else {
            const item = itemMap.get(GlobalConstants.ContainmentKey);
            if (item && !item.subItems.includes(system.shape)) {
              item.subItems.push(system.shape);
            }
          }
        } else {
          // Else we will add the system shape as an item in the menu item
          const newItem = new SystemManagerSystemsType(system.shape);
          this.menuItems.push(newItem);
          itemMap.set(system.shape, newItem);
        }
      }
    });
  }

  private pushToTemporaryMenuSystems(temporaryMenuSystems: SystemManagerRowVm[], system: SystemManagerRowVm): void {
    // Method used to push a system in the given object
    temporaryMenuSystems.push({
      index: system.index,
      label: system.label,
      order: system.order,
      switchValue: false,
      shape: system.shape,
    });
  }
}
