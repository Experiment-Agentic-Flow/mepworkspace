/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, Input, OnInit, Output, QueryList, ViewChildren } from '@angular/core';
import {
  ISystemManagerFacade,
  SYSTEM_MANAGER_FACADE_TOKEN,
} from '../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { SystemManagerRowVm } from '../../models/system-manager-row-vm';
import { SystemManagerSystemsType } from '../../models/system-manager-systems';
import { ContainmentTypes } from '../../../../../../shared/ui/src/lib/enums/containment-items';
import { SystemManagerInfo } from '../../models/system-manager-model';
import { GlobalConstants, dialogMap } from '../../constants/global-constants';
import { SystemManagerExportReturnCodes } from '../../../../../../shared/ui/src/lib/enums/system-manager-export-return-codes';
import { ITextButton } from '../../../../../../shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { SysquePopupConfig } from '../../models/sysque-popup-config';
import { createDialog } from '../../popup-dialog-factory/popup-dialog.facade';
import { Observable, Subscription } from 'rxjs';
import { SystemManagerRowTemplateComponent } from './system-manager-row-template/system-manager-row-template.component';
import { DxoItemDraggingProperties } from './system-manager-types';
import { SystemInfo } from '../../../../../data-access/src/lib/domain/system-info';
import { SystemOptionsReturnCodes } from '../../sysque-system-category-options/sysque-system-category-options.component';
// This component contains the implementation of the System Manager dialog
@Component({
  selector: 'system-manager',
  templateUrl: './system-manager.component.html',
  styleUrls: ['./system-manager.component.scss'],
})
export class SystemManagerComponent implements OnInit {
  @Input() data: SystemManagerInfo;
  @Input() componentTitle: string;
  @Output() close = new EventEmitter();
  @ViewChildren(SystemManagerRowTemplateComponent) rowTemplates: QueryList<SystemManagerRowTemplateComponent>;

  //#region Public members

  public systemsChecked: string[] = [];
  public isChecked = false;
  public exportButtonClicked = false;
  public title = GlobalConstants.AllSystemKey;
  public specificItems = false;
  public specificMenuSystems: SystemManagerRowVm[] = [];
  public alertType: string;
  public warningMessage = '';
  public showWarning = false;
  public visibleInvisibleSystems: SystemManagerRowVm[] = [];
  public menuItems: SystemManagerSystemsType[] = [];
  public alertHeight = 800;
  public nonAlertHeight = 750;
  public deletedSystemName = '';
  public duplicateSystemShape = '';
  public allSystemsSelected = true;

  //#endregion

  //#region Private members

  //Members used for the import button
  private selectedFileName: string;
  private selectedFilePath$: Observable<string>;
  private selectedFileNameSub: Subscription;
  private validFileName: string;
  private filePath: string;

  //#endregion

  constructor(@Inject(SYSTEM_MANAGER_FACADE_TOKEN) private systemManagerFacade: ISystemManagerFacade) {}

  //#region Public methods

  ngOnInit(): void {
    window.addEventListener(GlobalConstants.STORAGE, this.storageEventListener.bind(this));

    // Get the visible and invisible systems
    this.getVisibleInvisibleSystems();

    // Get the menu items for the left panel
    this.getShapes();
  }

  //#region Buttons values

  /**
   * This method is used to get the values for the add button
   */
  public get addButtonValues(): ITextButton<void> {
    return {
      name: this.data.addButton,
      width: '100%',
      isBordered: true,
      imageSrc: 'assets/img/slide_add.png',
      click: () => {
        console.log('Button clicked');
      },
    };
  }

  /**
   * This method is used to get the values for the export button
   */
  public get exportSystemsButtonValues(): ITextButton<void> {
    return {
      name: this.data.exportButton,
      width: '100%',
      imageSrc: 'assets/img/export_system_icon.png',
      click: () => {
        this.onExportClick();
      },
    };
  }

  /**
   * This method is used to get the values for the cancel request button
   */
  public get cancelRequestButtonValues(): ITextButton<void> {
    return {
      name: this.data.cancelRequestButton,
      width: '100%',
      imageSrc: 'assets/img/export_system_icon.png',
      click: () => {
        this.onCancelRequestClick();
      },
    };
  }

  /**
   * This method is used to get the values for the import button
   */
  public get importSystemsButtonValues(): ITextButton<void> {
    return {
      name: this.data.importButton,
      width: '100%',
      imageSrc: 'assets/img/import_system_icon.png',
      click: () => {
        this.onImportClick();
      },
    };
  }

  //#endregion

  //#region System Manager Row Template methods

  /**
   * Called when the row checked value is changed
   * @param param0 - The emitted event
   */
  public onRowCheckedChange({ label, detail }): void {
    if (detail && !this.systemsChecked.includes(label)) {
      this.systemsChecked.push(label);
    }
    if (!detail && this.systemsChecked.includes(label)) {
      this.systemsChecked = this.systemsChecked.filter((system) => system !== label);
    }
  }

  /**
   * Handles the context menu visibility
   * @param label The label of the system
   */
  public handleContextMenuVisibility(label: string): void {
    // When a context menu is opened, all the other context menus will be closed
    this.rowTemplates.forEach((rowTemplate) => {
      if (rowTemplate.rowVm.label !== label) {
        rowTemplate.contextMenu.hideContextMenu();
      }
    });
  }

  /**
   * Deletes a system
   * @param item - The system to be deleted
   */
  public deleteSystemLogic(item: string): void {
    // Get the state, update selected system and update the local storage
    const state = this.systemManagerFacade.getState();
    state.selectedSystem = item;
    this.deletedSystemName = item;
    this.systemManagerFacade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
    this.systemManagerFacade.updateLocalStorage(GlobalConstants.SCOPE, GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    let sysquePopupConfig = new SysquePopupConfig();

    // Create a new popup dialog configuration
    createDialog(sysquePopupConfig, GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG);
    this.systemManagerFacade.onSystemManagerItemClick(
      this.getDialogRoute(GlobalConstants.REMOVE_SYSTEM_NAME_DIALOG),
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  }

  /**
   * Renames a system
   * @param system - The system to be renamed
   */
  public renameSystem(system: string): void {
    // Get the state, update selected system and update the local storage
    const state = this.systemManagerFacade.getState();
    const systemRow = this.visibleInvisibleSystems.find((sys) => sys.label === system);
    state.selectedSystem = system;
    state.selectedCategory = systemRow?.shape;
    this.systemManagerFacade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
    this.systemManagerFacade.updateLocalStorage(GlobalConstants.SCOPE, GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    let sysquePopupConfig = new SysquePopupConfig();

    // Create a new popup dialog configuration
    createDialog(sysquePopupConfig, GlobalConstants.RENAME_SYSTEM_NAME_DIALOG);
    this.systemManagerFacade.onSystemManagerItemClick(
      this.getDialogRoute(GlobalConstants.RENAME_SYSTEM_NAME_DIALOG),
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  }

  /**
   * Duplicates a system
   * @param system - The system to be duplicated
   */
  public duplicateSystem(system: string): void {
    // Get the state, update selected system and update the local storage
    const state = this.systemManagerFacade.getState();
    const systemRow = this.visibleInvisibleSystems.find((sys) => sys.label === system);
    state.selectedSystem = system;
    state.selectedCategory = this.duplicateSystemShape = systemRow?.shape;
    this.systemManagerFacade.updateLocalStorage(GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY, state);
    this.systemManagerFacade.updateLocalStorage(GlobalConstants.SCOPE, GlobalConstants.SYSQUE_ELECTRICAL_STATE_KEY);
    let sysquePopupConfig = new SysquePopupConfig();

    // Create a new popup dialog configuration
    createDialog(sysquePopupConfig, GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG);
    this.systemManagerFacade.onSystemManagerItemClick(
      this.getDialogRoute(GlobalConstants.DUPLICATE_SYSTEM_NAME_DIALOG),
      sysquePopupConfig.width,
      sysquePopupConfig.height
    );
  }

  //#endregion

  public handleItemClick(event: { itemData: { name: string } }): void {
    // This will handle the event click of an item from the left panel
    let temporaryMenuSystems: SystemManagerRowVm[] = [];

    // If the item clicked is 'All systems' the title of the right panel container will be changed and the specificItems flag will be set to false
    if (event.itemData.name === GlobalConstants.AllSystemKey) {
      this.title = GlobalConstants.AllSystemKey;
      this.specificItems = false;

      // If the item clicked is 'All systems' the allSystemsSelected flag will be set to true
      this.allSystemsSelected = true;
      return;
    }

    // If the item clicked is not 'All systems' the allSystemsSelected flag will be set to false
    this.allSystemsSelected = false;

    // For the rest of the items a temporary object is created
    // it will contain all of the systems that have the system shape equal to item name clicked
    this.title = event.itemData.name;

    // Based on this flag, in the html, the dataSource will be set to 'visibleInvisibleSystems' or 'specificMenuSystems'
    this.specificItems = true;
    this.visibleInvisibleSystems.forEach((system) => {
      // If the item clicked name is 'Containment' it will check if the system shape is in ContainmentTypes enum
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

    // Based on this flag, in the html, the dataSource will be set to 'visibleInvisibleSystems' or 'specificMenuSystems'
    this.specificItems = true;
    this.visibleInvisibleSystems.forEach((system) => {
      if (item === system.shape) {
        this.pushToTemporaryMenuSystems(temporaryMenuSystems, system);
      }
    });

    this.specificMenuSystems = temporaryMenuSystems;
  }

  /**
   * Reorder the systems after drag and drop
   * @param e - The event emitted by the sortable component
   */
  public reorderLogic: DxoItemDraggingProperties['onReorder'] = (e) => {
    // Get the start and end index of the dragged item
    const startIndex = e.fromIndex;
    const endIndex = e.toIndex;

    if (startIndex < endIndex) {
      // Update list of visible and invisible systems after drag and drop from top to bottom
      this.dragAndDropFromTopToBottom(startIndex, endIndex);
    } else {
      // Update list of visible and invisible systems after drag and drop from bottom to top
      this.dragAndDropFromBottomToTop(startIndex, endIndex);
    }
  };

  /**
   * This method is used to handle the click event of the import button
   * Get the file path and check if is valid
   * If the file is valid, update the local storage with the file path and open the import systems dialog
   */
  public onImportClick(): void {
    // Browse the file and get the file path
    this.selectedFilePath$ = this.systemManagerFacade.browseFile();
    this.selectedFileNameSub = this.selectedFilePath$.subscribe((response) => {
      // Check if the file path is invalid
      if (response === SystemManagerExportReturnCodes[SystemManagerExportReturnCodes.InvalidFileSelection]) {
        return;
      }

      this.filePath = response;
      this.selectedFileName = response.split('\\').pop();
      const fileExtension = this.selectedFileName.split('.').pop();
      const allowedExtension = '.SYSELECTRICAL';

      // Check if the selected file is a SYSELECTRICAL file
      if (allowedExtension !== `.${fileExtension}`) {
        // Clear the selected file name
        this.validFileName = '';

        // Show a toast notification with an error message
        this.showAlert('Please select a valid SYSELECTRICAL file', AlertType.Warning);
      } else {
        this.validFileName = this.selectedFileName;
      }
    });
    if (this.validFileName) {
      // Update the local storage with the file path
      this.systemManagerFacade.updateLocalStorage(GlobalConstants.IMPORT_SYSTEMS_FILE, this.filePath);

      // Create a new popup dialog configuration
      let sysquePopupConfig = new SysquePopupConfig();
      createDialog(sysquePopupConfig, GlobalConstants.IMPORT_SYSTEMS_DIALOG);
      this.systemManagerFacade.onSystemManagerItemClick(
        this.getDialogRoute(GlobalConstants.IMPORT_SYSTEMS_DIALOG),
        sysquePopupConfig.width,
        sysquePopupConfig.height
      );

      // Clear the selected file name
      this.selectedFileNameSub.unsubscribe();
    }
  }

  public onExportClick(): void {
    // Check if the export button is clicked for the first time
    if (!this.exportButtonClicked) {
      this.exportButtonClicked = true;
      return;
    }

    // If the export button was not clicked for the first time it will call the facade to apply the logic for export button clicked
    this.systemManagerFacade.onExportClick(this.systemsChecked).subscribe((response) => {
      if (response === SystemManagerExportReturnCodes.Success) {
        this.showAlert(GlobalConstants.SystemExportSuccess, AlertType.Success);
      } else if (response === SystemManagerExportReturnCodes.NotSysQueSystem) {
        this.showAlert(GlobalConstants.NoSysQueSystem, AlertType.Warning);
      }
    });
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

    // The option 'All system' is added as it's not dependent of the system shape
    this.menuItems.push(new SystemManagerSystemsType(GlobalConstants.AllSystemKey));
    itemMap.set(GlobalConstants.AllSystemKey, this.menuItems[0]);

    // Take each system from the 'visibleInvisibleSystems' object to check the system shape and push it to menuItems
    this.visibleInvisibleSystems.forEach((system) => {
      // First we check that the system shape is not already in the menuItems
      if (!itemMap.has(system.shape)) {
        // If one of the Containment types is found, then the shape is added as a sub item in the Containment menu item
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
          // Else the system shape will be added as an item in the menu item
          const newItem = new SystemManagerSystemsType(system.shape);
          this.menuItems.push(newItem);
          itemMap.set(system.shape, newItem);
        }
      }
    });
  }

  public onDismissClick(): void {
    this.systemManagerFacade.onWindowResize(this.nonAlertHeight);
    this.warningMessage = '';
    this.showWarning = false;
  }

  public showAlert(message: string, alertType: string): void {
    this.systemManagerFacade.onWindowResize(this.alertHeight);
    this.warningMessage = message;
    this.showWarning = true;
    this.alertType = alertType;

    setTimeout(() => {
      this.warningMessage = '';
      this.showWarning = false;
    }, 5000);
  }

  /**
   * This method is used to handle the click event of the discard changes button
   */
  public onDiscardChangesClick(): void {
    // If the discard changes button is clicked,
    // The visible and invisible systems will be updated to the original state
    this.getVisibleInvisibleSystems();
  }

  /**
   * This method is used to handle the click event of the save changes button
   */
  public onSaveChangesClick(): void {
    // If the save changes button is clicked,
    // The visible and invisible systems will be updated to the new state
    const systems: SystemInfo[] = this.getListOfSystemInfo();

    // Call the facade to save the reordered systems
    const result = this.systemManagerFacade.saveReorderedSystems(systems);
    if (result === SystemOptionsReturnCodes.Success) {
      this.showAlert(GlobalConstants.ChangesSaveSuccessfully, AlertType.Success);
    } else {
      this.showAlert(GlobalConstants.ReorderingFailed, AlertType.Warning);
    }
  }

  /**
   * Used to handle the storage event listener
   * @param event the storage event
   */
  public storageEventListener(event: StorageEvent): void {
    if (!event) return;

    switch (event.key) {
      case GlobalConstants.IMPORT_SYSTEMS_SUCCESS:
        // If the import was successful, the visible and invisible systems will be updated
        this.getVisibleInvisibleSystems();
        break;
      case GlobalConstants.SYSTEM_DELETED_SUCCESS:
        // If the system was deleted, the all systems list and the specific menu systems will be updated
        this.visibleInvisibleSystems = this.visibleInvisibleSystems.filter(
          (system) => system.label !== this.deletedSystemName
        );
        this.specificMenuSystems = this.specificMenuSystems.filter((system) => system.label !== this.deletedSystemName);
        break;
      case GlobalConstants.SYSTEM_RENAMED_SUCCESS:
        // If the system was renamed, the all systems list and the specific menu systems will be updated
        this.getVisibleInvisibleSystems();
        this.specificMenuSystems.forEach((specificSystem) => {
          const matchingSystem = this.visibleInvisibleSystems.find((system) => system.order === specificSystem.order);
          if (matchingSystem) {
            specificSystem.label = matchingSystem.label;
          }
        });
        break;
      case GlobalConstants.SYSTEM_DUPLICATED_SUCCESS:
        // If the system was duplicated, the all systems list and the specific menu systems will be updated
        this.getVisibleInvisibleSystems();
        if (this.specificMenuSystems[0]?.shape === this.duplicateSystemShape) {
          this.specificMenuSystems = this.visibleInvisibleSystems.filter(
            (system) => system.shape === this.duplicateSystemShape
          );
        }
        break;
    }
  }

  //#endregion

  //#region Private methods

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

  /**
   * Get the visible and invisible systems from the backend
   */
  private getVisibleInvisibleSystems() {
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
  }

  /**
   * Get the route for the dialog
   * @param route - The route to be checked
   * @returns - The route for the dialog
   */
  private getDialogRoute(route: string): string {
    const values = Array.from(dialogMap.values());
    const keys = Array.from(dialogMap.keys());
    if (values.filter((v) => v === route).length > 0) {
      const routingKey = keys.find((key) => dialogMap.get(key) === route);
      return `dialog/${routingKey}`;
    }
  }

  /**
   * Converts the list of visible and invisible systems to a list of system info
   * @returns - The list of system info
   */
  private getListOfSystemInfo(): SystemInfo[] {
    let systems: SystemInfo[] = [];
    this.visibleInvisibleSystems.forEach((system) => {
      systems.push({
        name: system.label,
        id: system.order,
        unitType: '',
        inVisibility: '',
        systemShape: system.shape,
        isHangerEnabled: false,
        isClearance: false,
      });
    });

    return systems;
  }

  /**
   * Update the visibleInvisibleSystems array after drag and drop from top to bottom
   * @param startIndex start index of the dragged item
   * @param endIndex end index of the dragged item
   */
  private dragAndDropFromTopToBottom(startIndex: number, endIndex: number): void {
    let selectedItems: SystemManagerRowVm[] = [];
    let allSystems = this.visibleInvisibleSystems;

    // Get the selected items
    selectedItems = allSystems.slice(startIndex, endIndex + 1);

    // Check if there are no selected items
    if (selectedItems.length === 0) {
      return;
    }

    // Get the first item
    const firstItem = selectedItems.shift();
    const firstIndex = firstItem.index;
    const firstOrder = firstItem.order;

    // Update first item with index and order from last item
    firstItem.index = selectedItems[selectedItems.length - 1].index;
    firstItem.order = selectedItems[selectedItems.length - 1].order;

    // Update the rest of the items
    const selectedItemsCopy = JSON.parse(JSON.stringify(selectedItems));
    for (let index = 1; index < selectedItems.length; index++) {
      selectedItems[index].index = selectedItemsCopy[index - 1].index;
      selectedItems[index].order = selectedItemsCopy[index - 1].order;
    }

    // Update second item with index and order from first item
    selectedItems[0].index = firstIndex;
    selectedItems[0].order = firstOrder;

    // Add the updated first item to the end of the array
    selectedItems.push(firstItem);

    // Update the visibleInvisibleSystems array
    this.visibleInvisibleSystems.splice(startIndex, endIndex - startIndex + 1, ...selectedItems);
  }

  /**
   * Update the visibleInvisibleSystems array after drag and drop from bottom to top
   * @param startIndex start index of the dragged item
   * @param endIndex end index of the dragged item
   */
  private dragAndDropFromBottomToTop(startIndex: number, endIndex: number): void {
    let selectedItems: SystemManagerRowVm[] = [];
      let allSystems = this.visibleInvisibleSystems;
      // Get the selected items
      selectedItems = allSystems.slice(endIndex, startIndex + 1);

      // Check if there are no selected items
      if (selectedItems.length === 0) {
        return;
      }

      // Get the last item
      const lastItem = selectedItems.pop();
      const lastIndex = lastItem.index;
      const lastOrder = lastItem.order;

      // Update last item with index and order from first item
      lastItem.index = selectedItems[0].index;
      lastItem.order = selectedItems[0].order;

      // Update the rest of the items
      const selectedItemsCopy = JSON.parse(JSON.stringify(selectedItems));
      for (let index = 0; index < selectedItems.length - 1; index++) {
        selectedItems[index].index = selectedItemsCopy[index + 1].index;
        selectedItems[index].order = selectedItemsCopy[index + 1].order;
      }

      // Update last but one item with index and order from last item
      selectedItems[selectedItems.length - 1].index = lastIndex;
      selectedItems[selectedItems.length - 1].order = lastOrder;

      // Add the updated first item to the end of the array
      selectedItems.unshift(lastItem);

      // Update the visibleInvisibleSystems array
      this.visibleInvisibleSystems.splice(endIndex, startIndex - endIndex + 1, ...selectedItems);
  }

  //#endregion
}
