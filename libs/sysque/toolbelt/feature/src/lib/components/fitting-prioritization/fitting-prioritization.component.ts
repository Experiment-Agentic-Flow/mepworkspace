/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { Component, EventEmitter, Inject, OnInit, Output } from '@angular/core';
import {
  FITTING_PRIORITIZATION_FACADE_TOKEN,
  IFittingPrioritizationFacade,
} from '../../../../../data-access/src/lib/domain/facades-models/fitting-prioritization-facade-interface';
import { GlobalConstants } from '../../constants/global-constants';
import { SysqueElectricalState } from '../../models/sysque-electrical-state';
import { Observable, of } from 'rxjs';
import { SystemInfo } from '../../../../../../toolbelt/data-access/src/lib/domain/system-info';
import { DxoItemDraggingProperties } from './fitting-prioritization-types';
import { FittingPrioritizationRowVm } from '../../models/fitting-prioritization-row-vm';
import { ITextButton } from '../../../../../../shared/ui/src/lib/components/sysque-text-button/sysque-text-button-types';
import { FittingPrioritization } from '../../../../../data-access/src/lib/domain/fitting-prioritization-types';
import { FittingPrioritizationReturnCodes } from '../../models/fitting-prioritization-return-codes-types';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';
import { DropdownItem } from '../../../../../../shared/ui/src/lib/models/dropdown-item-types';

@Component({
  selector: 'fitting-prioritization',
  templateUrl: './fitting-prioritization.component.html',
  styleUrls: ['./fitting-prioritization.component.scss'],
})
export class FittingPrioritizationComponent implements OnInit {
  @Output() close = new EventEmitter();

  //#region Public members

  public state: SysqueElectricalState;
  public fittingPrioritizationRows: FittingPrioritizationRowVm[] = [];

  // Static values
  public componentTitle = GlobalConstants.FittingPrioritizationTitle;
  public revertChangesButton = GlobalConstants.RevertChangesButton;
  public saveOrderButton = GlobalConstants.SaveOrderButton;
  public shapePlaceholder = GlobalConstants.ShapePlaceholder;
  public fittingTypesPlaceholder = GlobalConstants.FittingTypePlaceholder;
  public columnsNames = GlobalConstants.FittingPrioritizationColumns;
  public shapeKey = GlobalConstants.ShapeKey;

  // The following observables are used to get the data from the backend
  public systems$: Observable<SystemInfo[]>;
  public shapes$: Observable<{ shape: string; id: string }[]>;
  public fittingTypes$: Observable<string[]>;

  // The following variables are used to store the selected values
  public selectedSystem: string;
  public selectedShape: string;
  public selectedFittingType: string;

  // The following variables are used to show the alert message
  public alertType: string;
  public warningMessage = '';
  public showWarning = false;
  public alertHeight = 822;
  public nonAlertHeight = 762;

  //#endregion

  //#region Private members

  private allFittings$: Observable<FittingPrioritization[]>;

  //#endregion

  /**
   * Constructs a new instance of the ImportSystemsComponent
   * @param facade - The facade for the import systems
   */
  constructor(@Inject(FITTING_PRIORITIZATION_FACADE_TOKEN) private facade: IFittingPrioritizationFacade) {}

  //#region Public methods

  /**
   * Angular lifecycle method that is called after the component is initialized.
   * This method is used for initialization logic.
   */
  public ngOnInit(): void {
    // Get the state from the facade
    this.state = this.facade.getState();

    // Initialize the list of systems, shapes, fitting types and items
    this.initializeList();
  }

  /**
   * This method is used to get the values for the add component button
   */
  public get addButtonValues(): ITextButton<void> {
    return {
      name: GlobalConstants.AddComponentButton,
      width: '100%',
      isBordered: true,
      imageSrc: 'assets/img/slide_add.png',
      click: () => {
        console.log('Button clicked');
      },
    };
  }

  //#region Event handlers

  /**
   * Event handler for the system changed event
   * @param event - The event emitted by the system dropdown
   */
  public onSystemChanged(event: DropdownItem): void {
    // If the selected value is undefined, return
    if (!event.value) return;

    // Set the selected system
    this.selectedSystem = event.value;

    // Get shapes of the selected system
    this.createShapeList();

    // Get fitting types of the selected system and shape
    this.fittingTypes$ = this.facade.getFittingTypes(this.selectedSystem, this.selectedShape);
  }

  /**
   * Event handler for the shape changed event
   * @param event - The event emitted by the shape dropdown
   */
  public onShapeChanged(event: DropdownItem): void {
    // If the selected value is undefined, return
    if (!event.value) return;

    // Set the selected shape
    this.selectedShape = event.value;

    // Get fitting types of the selected system and shape
    this.fittingTypes$ = this.facade.getFittingTypes(this.selectedSystem, this.selectedShape);
  }

  /**
   * Event handler for the fitting type changed event
   * @param event - The event emitted by the fitting type dropdown
   */
  public onFittingTypeChanged(event: DropdownItem): void {
    // If the selected value is undefined, return
    if (!event.value) return;

    // Set the selected fitting type
    this.selectedFittingType = event.value;

    // Get fittings based on system, category and fitting type
    this.getFittingPrioritizationRows();
  }

  //#endregion

  /**
   * Close the window
   */
  public closeWindow(): void {
    this.facade.closeWindow();
    this.close.emit();
  }

  /**
   * This method is used to handle the click event of the dismiss button from the alert message
   */
  public onDismissClick(): void {
    this.facade.resizeWindowHeight(this.nonAlertHeight);
    this.warningMessage = '';
    this.showWarning = false;
  }

  /**
   * Reorder the fittings after drag and drop
   * @param e - The event emitted by the sortable component
   */
  public reorderLogic: DxoItemDraggingProperties['onReorder'] = (e) => {
    // Get the start and end index of the dragged item
    const startIndex = e.fromIndex;
    const endIndex = e.toIndex;

    if (startIndex < endIndex) {
      // Update list of fittings after drag and drop from top to bottom
      this.dragAndDropFromTopToBottom(startIndex, endIndex);
    } else {
      // Update list of fittings after drag and drop from bottom to top
      this.dragAndDropFromBottomToTop(startIndex, endIndex);
    }
  };

  /**
   * Set clicked fitting as selected and unselect the rest of the fittings
   * @param index - The index of the fitting
   */
  public toggleSelected(index: string): void {
    this.fittingPrioritizationRows.forEach((fitting) => {
      if (fitting.index !== index) {
        // If the fitting is not the selected one, it will be unselected
        fitting.selected = false;
      } else {
        // If the fitting is selected, it will be unselected and otherwise
        fitting.selected = !fitting.selected;
      }
    });
  }

  /**
   * Get the styling class for the row
   * @param fittingVm - The row for which the class is needed
   * @returns - The class for the row
   */
  public getRowClass(fittingVm: { index: string; selected: boolean }): string {
    const position = this.getPosition(fittingVm.index);

    if (position % 2 !== 0 && fittingVm.selected) {
      return GlobalConstants.UNBANDED_BACKGROUND_SELECTED;
    } else if (position % 2 !== 0 && !fittingVm.selected) {
      return GlobalConstants.UNBANDED_BACKGROUND_UNSELECTED;
    } else if (position % 2 === 0 && fittingVm.selected) {
      return GlobalConstants.BANDED_BACKGROUND_SELECTED;
    } else {
      return GlobalConstants.BANDED_BACKGROUND_UNSELECTED;
    }
  }

  /**
   * Revert the changes made in the order of the fittings
   */
  public revertChanges(): void {
    // If the user wants to revert the changes, the list of fittings will get back to the original order
    this.getFittingPrioritizationRows();
  }

  /**
   * Save the order of the fittings
   */
  public saveOrder(): void {
    // If the user wants to save the order, the list of fittings will be saved
    const items: FittingPrioritization[] = this.getListOfItems();

    // Call the facade to make a request to backend to save the order of the fittings
    const result = this.facade.reorderFittings(items, this.selectedSystem, this.selectedShape);
    if (result === FittingPrioritizationReturnCodes.Success) {
      this.showAlert(GlobalConstants.ChangesSaveSuccessfully, AlertType.Success);
      // If the reorder was successful, the local storage will be updated
      localStorage.removeItem(GlobalConstants.REORDERED_FITTINGS_SUCCESS);
      localStorage.setItem(GlobalConstants.REORDERED_FITTINGS_SUCCESS, this.selectedSystem);
      // All fittings will be unselected
      this.resetSelectedFittings();
    } else {
      // If the reorder was not successful, the user will be notified
      this.showAlert(GlobalConstants.ReorderingFittingsFailed, AlertType.Warning);
    }
  }

  //#endregion

  //#region Private methods

  /**
   * Converts the list of fitting prioritization rows to a list of items
   * @returns - The list of items
   */
  private getListOfItems(): FittingPrioritization[] {
    let items: FittingPrioritization[] = [];

    // Get the list of items that will be sent to the backend
    this.fittingPrioritizationRows.forEach((fitting) => {
      items.push({
        name: fitting.label,
        position: fitting.order,
        shape: fitting.shape,
        fittingType: fitting.fittingType,
      });
    });

    return items;
  }

  /**
   * Update the fittingPrioritizationRows array after drag and drop from top to bottom
   * @param startIndex start index of the dragged item
   * @param endIndex end index of the dragged item
   */
  private dragAndDropFromTopToBottom(startIndex: number, endIndex: number): void {
    let selectedItems: FittingPrioritizationRowVm[] = [];
    const allItems = this.fittingPrioritizationRows;

    // Get the selected item
    selectedItems = allItems.slice(startIndex, endIndex + 1);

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
      selectedItems[index].index = selectedItemsCopy[index - 1]?.index;
      selectedItems[index].order = selectedItemsCopy[index - 1]?.order;
    }

    // Update second item with index and order from first item
    selectedItems[0].index = firstIndex;
    selectedItems[0].order = firstOrder;

    // Add the updated first item to the end of the array
    selectedItems.push(firstItem);

    // Update the fittingPrioritizationRows array
    this.fittingPrioritizationRows.splice(startIndex, endIndex - startIndex + 1, ...selectedItems);
  }

  /**
   * Update the fittingPrioritizationRows array after drag and drop from bottom to top
   * @param startIndex start index of the dragged item
   * @param endIndex end index of the dragged item
   */
  private dragAndDropFromBottomToTop(startIndex: number, endIndex: number): void {
    let selectedItems: FittingPrioritizationRowVm[] = [];
    const allItems = this.fittingPrioritizationRows;

    // Get the selected items
    selectedItems = allItems.slice(endIndex, startIndex + 1);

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

    // Update the fittingPrioritizationRows array
    this.fittingPrioritizationRows.splice(endIndex, startIndex - endIndex + 1, ...selectedItems);
  }

  /**
   * Get the position of the fitting in the list
   * @param index - The index of the fitting
   * @returns - The position of the fitting in the list
   */
  private getPosition(index: string): number {
    return this.fittingPrioritizationRows.findIndex((system) => system.index === index);
  }

  /**
   * Initialize the list of systems, shapes, fitting types and items
   */
  private initializeList(): void {
    // Get systems and set the selected system
    this.systems$ = this.facade.getSystems();
    this.selectedSystem = this.state.selectedSystem;

    // If the selected system is undefined, return
    // Selected system is undefined when the user opens the dialog from toolbelt without selecting a system
    if (!this.selectedSystem) return;

    // Get shapes of the selected system
    this.createShapeList();

    // Get fitting types of the selected system and shape
    this.fittingTypes$ = this.facade.getFittingTypes(this.selectedSystem, this.selectedShape);
  }

  /**
   * Get the list of items based on fitting type
   */
  private getItemsBasedOnFittyngType(): void {
    this.fittingPrioritizationRows = [];
    
    // Get the fittings based on fitting type
    this.allFittings$.subscribe((fittings) => {
      fittings.forEach((item) => {
        if (item.fittingType === this.selectedFittingType) {
          this.fittingPrioritizationRows.push({
            order: item.position,
            label: item.name,
            index: item.position,
            shape: item.shape,
            fittingType: item.fittingType,
          });
        }
      });
    });
  }

  /**
   * Create the list of shapes
   */
  private createShapeList(): void {
    let otherList: { shape: string; id: string }[] = [];
    let countShape = 0;
    
    this.facade.getShapes(this.selectedSystem).subscribe((shapes) => {
      shapes.forEach((shape) => {
        otherList.push({ shape: shape, id: countShape.toString() });
        countShape += 1;
      });
    });

    this.shapes$ = of(otherList);
    this.shapes$.subscribe((shapes) => {
      this.selectedShape = shapes[0].shape;
    });
  }

  /**
   * Get the fitting prioritization rows based on the fitting type
   */
  private getFittingPrioritizationRows(): void {
    // Get all fittings
    this.allFittings$ = this.facade.getItems(this.selectedSystem, this.selectedShape);

    // Filter the fittings based on the fitting type
    this.getItemsBasedOnFittyngType();
  }

  /**
   * Show alert message
   * @param message - The message to be shown in the alert
   * @param alertType - The type of the alert
   */
  private showAlert(message: string, alertType: string): void {
    this.facade.resizeWindowHeight(this.alertHeight);
    this.warningMessage = message;
    this.showWarning = true;
    this.alertType = alertType;

    // Dismiss the alert message after 5 seconds
    setTimeout(() => {
      this.onDismissClick();
    }, 5000);
  }

  /**
   * Reset the selected fittings to false
   */
  private resetSelectedFittings(): void {
    this.fittingPrioritizationRows = this.fittingPrioritizationRows.map((fitting) => ({ ...fitting, selected: false }));
  }

  //#endregion
}
