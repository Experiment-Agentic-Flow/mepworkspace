import { BehaviorSubject, Subject } from 'rxjs';
import { AddTakeoffWorkflow } from '../models/add-takeoff-workflow.enum';

export class QuantityTakeoffGridsInteractionService {
  private activeAddTakeoffWorkflowSubject = new BehaviorSubject<AddTakeoffWorkflow>(AddTakeoffWorkflow.None);
  activeAddTakeoffWorkflow$ = this.activeAddTakeoffWorkflowSubject.asObservable();

  // Changed to Subject to emit one-time events without replay
  private addElementToGridSubject = new Subject<string>();
  addElementToGrid$ = this.addElementToGridSubject.asObservable();

  private commitAddedElementSubject = new Subject<string>();
  commitAddedElement$ = this.commitAddedElementSubject.asObservable();

  // Track the current parent ID for commit
  private currentParentId: string | null = null;

  addElementToGrid(parentId: string) {
    this.currentParentId = parentId;
    this.addElementToGridSubject.next(parentId);
    this.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddElement);
  }

  setActiveAddTakeoffWorkflow(workflow: AddTakeoffWorkflow) {
    this.activeAddTakeoffWorkflowSubject.next(workflow);
  }

  commitAddedElement() {
    if (this.currentParentId) {
      this.commitAddedElementSubject.next(this.currentParentId);
      this.currentParentId = null;
    }
  }
}
