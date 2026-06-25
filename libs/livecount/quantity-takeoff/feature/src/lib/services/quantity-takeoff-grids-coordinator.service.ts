import { BehaviorSubject, Subject } from 'rxjs';
import { AddTakeoffWorkflow } from '../models/add-takeoff-workflow.enum';
import { CellPreparedEvent, EditingStartEvent } from 'devextreme/ui/data_grid';
import { ItemSelection } from '../models/item-selection.model';

/**
 * Manages the workflow state and coordination between master (item) and detail (element) grids.
 * Handles which grid is active for adding rows and coordinates the timing of operations.
 *
 * Responsibilities:
 * - Track active workflow state (AddItem, AddElement, None)
 * - Prevent editing of annotated cells (shared concern)
 */
export class QuantityTakeoffGridsCoordinatorService {
  private activeAddTakeoffWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.None);
  activeAddTakeoffWorkflow$ = this.activeAddTakeoffWorkflowSubject.asObservable();

  // Changed to Subject to emit one-time events without replay
  private addElementToGridSubject = new Subject<string>();
  addElementToGrid$ = this.addElementToGridSubject.asObservable();
  private itemGridExpandedSubject = new Subject<string>();
  itemGridExpanded$ = this.itemGridExpandedSubject.asObservable();
  private itemsSelectedSubject = new Subject<Array<ItemSelection>>();
  itemsSelected$ = this.itemsSelectedSubject.asObservable();

  addElementToGrid(parentId: string) {
    this.addElementToGridSubject.next(parentId);
    this.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddElement);
  }

  itemGridExpanded(id: string) {
    this.itemGridExpandedSubject.next(id);
  }

  setActiveAddTakeoffWorkflow(workflow: AddTakeoffWorkflow) {
    this.activeAddTakeoffWorkflowSubject.next(workflow);
  }

  itemsSelected(items: Array<ItemSelection>) {
    this.itemsSelectedSubject.next(items);
  }

  preventGridsEditingCellIfAnnotated(event: EditingStartEvent) {
    if (!!event.data?.[event.column.name]?.hasAnnotation || !!event.data?.[event.column.name]?.pendingAnnotation) {
      event.cancel = true;
    }
  }

  makeCellsReadOnlyIfAnnotated(event: CellPreparedEvent) {
    if (!!event.data?.[event.column.name]?.hasAnnotation || !!event.data?.[event.column.name]?.pendingAnnotation) {
      event.cellElement.classList.add('read-only-cell');
    }
  }
}
