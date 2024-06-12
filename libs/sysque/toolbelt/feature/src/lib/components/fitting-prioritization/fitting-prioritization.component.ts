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
  public systems$: Observable<SystemInfo[]>;
  public categories$: Observable<string[]>;
  public fittingTypes$: Observable<string[]>;
  public fittingPrioritizationRows: FittingPrioritizationRowVm[] = [];
  public systemName: string;
  public shapeName: string;
  public fittingType: string;
  public shapePlaceholder = GlobalConstants.ShapePlaceholder;
  public fittingTypesPlaceholder = GlobalConstants.FittingTypePlaceholder;
  public columnsNames = GlobalConstants.FittingPrioritizationColumns;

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
    this.state = this.facade.getState();
    this.systemName = this.state.selectedSystem;
    this.shapeName = this.state.selectedCategory;
    this.systems$ = of(this.state.systemList);

    // Get categories of the selected system
    //TODO: Implement the logic to get the categories
    this.categories$ = of(['category 1', 'category 2']);

    // Get fitting types of the selected system and category
    //TODO: Implement the logic to get the fitting types
    this.fittingTypes$ = of(['elbow', 'union']);

    // Get the fittings based on system, category and fitting type
    //TODO: Implement the logic to get the fittings properties
    for (let i = 0; i < 10; i++) {
      this.fittingPrioritizationRows.push({
        index: i.toString(),
        order: i.toString(),
        label: 'A ridiculously long Component Name 1234567890 123456789',
        fittingType: 'Elbow',
        shape: 'Shape 1',
      });
    };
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

  //#endregion
}
