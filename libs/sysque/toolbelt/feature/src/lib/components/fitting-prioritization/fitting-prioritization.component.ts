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

@Component({
  selector: 'fitting-prioritization',
  templateUrl: './fitting-prioritization.component.html',
  styleUrls: ['./fitting-prioritization.component.scss'],
})
export class FittingPrioritizationComponent implements OnInit {
  @Output() close = new EventEmitter();

  //#region Public members

  public componentTitle = GlobalConstants.FittingPrioritizationTitle;
  public revertChangesButton = GlobalConstants.RevertChangesButton;
  public saveOrderButton = GlobalConstants.SaveOrderButton;
  public state: SysqueElectricalState;
  public fittingPrioritizationRows: FittingPrioritizationRowVm[] = [];
  public shapePlaceholder = GlobalConstants.ShapePlaceholder;
  public fittingTypesPlaceholder = GlobalConstants.FittingTypePlaceholder;
  public columnsNames = GlobalConstants.FittingPrioritizationColumns;

  //The following observables are used to get the data from the backend
  public systems$: Observable<SystemInfo[]>;
  public shapes$: Observable<string[]>;
  public fittingTypes$: Observable<string[]>;

  //The following variables are used to store the selected values
  public selectedSystem: string;
  public selectedShape: string;
  public selectedFittingType: string;

  //#endregion

  //#region Private members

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
    console.log('FittingPrioritizationComponent initialized');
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
  public onSystemChanged(event: any): void {
    // If the selected value is undefined, return
    if (!event.value) return;

    // Set the selected system
    this.selectedSystem = event.value;

    // Get shapes of the selected system
    this.shapes$ = this.facade.getShapes(this.selectedSystem);
    this.shapes$.subscribe((shapes) => {
      this.selectedShape = shapes[0];
    });

    // Get fitting types of the selected system and shape
    this.fittingTypes$ = this.facade.getFittyngTypes(this.selectedSystem, this.selectedShape);
    this.fittingTypes$.subscribe((fittingTypes) => {
      this.selectedFittingType = fittingTypes[0];
    });

    // Get the fitting prioritization rows
    this.getItems();
  }

  /**
   * Event handler for the shape changed event
   * @param event - The event emitted by the shape dropdown
   */
  public onShapeChanged(event: any): void {
    // If the selected value is undefined, return
    if (!event.value) return;

    // Set the selected shape
    this.selectedShape = event.value;

    // Get fitting types of the selected system and shape
    this.fittingTypes$ = this.facade.getFittyngTypes(this.selectedSystem, this.selectedShape);
    this.fittingTypes$.subscribe((fittingTypes) => {
      this.selectedFittingType = fittingTypes[0];
    });

    // Get the fitting prioritization rows
    this.getItems();
  }

  /**
   * Event handler for the fitting type changed event
   * @param event - The event emitted by the fitting type dropdown
   */
  public onFittingTypeChanged(event: any): void {
    // If the selected value is undefined, return
    if (!event.value) return;

    // Set the selected fitting type
    this.selectedFittingType = event.value;

    // Get the fittings based on system, category and fitting type
    this.getItems();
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
      return 'unbanded-background-selected';
    } else if (position % 2 !== 0 && !fittingVm.selected) {
      return 'unbanded-background-unselected';
    } else if (position % 2 === 0 && fittingVm.selected) {
      return 'banded-background-selected';
    } else {
      return 'banded-background-unselected';
    }
  }

  /**
   * Revert the changes made in the order of the fittings
   */
  public revertChanges(): void {
    //TODO: Implement the logic to revert the changes
  }

  /**
   * Save the order of the fittings
   */
  public saveOrder(): void {
    //TODO: Implement the logic to save the order of the fittings
  }

  //#endregion

  //#region Private methods

  /**
   * Get the list of items from the backend
   */
  private getItems() {
    // Call the facade to make a request to backend to take the information needed for items from XML file
    this.facade.getItems(this.selectedSystem, this.selectedShape, this.selectedFittingType).subscribe((response) => {
      let dataSource: FittingPrioritizationRowVm[] = [];
      let countRow = 0;
      response.forEach((item) => {
        dataSource.push({
          order: item.id,
          label: item.name,
          index: countRow.toString(),
          shape: item.shape,
          fittingType: item.fittingType,
        });
        countRow += 1;
      });
      this.fittingPrioritizationRows = dataSource;
    });
  }

  /**
   * Update the fittingPrioritizationRows array after drag and drop from top to bottom
   * @param startIndex start index of the dragged item
   * @param endIndex end index of the dragged item
   */
  private dragAndDropFromTopToBottom(startIndex: number, endIndex: number): void {
    //TODO: Implement the logic to update the fittingPrioritizationRows array after drag and drop from top to bottom
  }

  /**
   * Update the fittingPrioritizationRows array after drag and drop from bottom to top
   * @param startIndex start index of the dragged item
   * @param endIndex end index of the dragged item
   */
  private dragAndDropFromBottomToTop(startIndex: number, endIndex: number): void {
    //TODO: Implement the logic to update the fittingPrioritizationRows array after drag and drop from bottom to top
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

    if (!this.selectedSystem) return;

    // Get shapes of the selected system
    this.shapes$ = this.facade.getShapes(this.selectedSystem);
    this.shapes$.subscribe((shapes) => {
      this.selectedShape = shapes[0];
    });

    // Get fitting types of the selected system and shape
    this.fittingTypes$ = this.facade.getFittyngTypes(this.selectedSystem, this.selectedShape);
    this.fittingTypes$.subscribe((fittingTypes) => {
      this.selectedFittingType = fittingTypes[0];
    });

    // Get the fittings based on system, category and fitting type
    this.getItems();
  }

  //#endregion
}
