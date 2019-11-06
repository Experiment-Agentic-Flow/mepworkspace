import { Component, Output, EventEmitter, ViewChild, OnDestroy, OnInit } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, take, takeWhile } from 'rxjs/operators';
import { Guid } from 'guid-typescript';

import { PhysicalDrawing } from '@hcworkspace/persist';
import { StateService } from '../../application-services/state.service';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-manage-drawings',
  templateUrl: './manage-drawings.component.html',
  styleUrls: ['./manage-drawings.component.scss']
})
export class ManageDrawingsComponent implements OnInit, OnDestroy {
  alive = true;
  added = false;
  gridRowLength: number;
  isValid = true;

  public dataSource$: Observable<PhysicalDrawing[]>;
  public showBusy$: Observable<boolean>;
  private selectedEstimateId: BehaviorSubject<string>;
  private selectedEstimateLoaded$: Observable<boolean>;
  public localPhysicalDrawings$: BehaviorSubject<PhysicalDrawing[]>;

  @ViewChild('physicalDrawingsGrid', { static: false }) dataGrid: DxDataGridComponent;

  @Output() onSave = new EventEmitter<PhysicalDrawing[]>();
  @Output() onClose = new EventEmitter<void>();

  constructor(private stateService: StateService) {
    this.selectedEstimateId = new BehaviorSubject('');
    this.selectedEstimateLoaded$ = this.stateService.selectedEstimateLoaded$;
    this.localPhysicalDrawings$ = new BehaviorSubject(undefined);
    this.stateService.physicalDrawings$.pipe(takeWhile(() => this.alive)).subscribe(pd => {
      this.localPhysicalDrawings$.next(pd);
    });
    this.showBusy$ = this.selectedEstimateLoaded$.pipe(map(v => !v));
    this.dataSource$ = combineLatest(this.selectedEstimateLoaded$, this.localPhysicalDrawings$).pipe(map(([estimateLoaded, physicalDrawings]) => {
      return estimateLoaded ? [...physicalDrawings] : [];
    }));
    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe(value => this.selectedEstimateId.next(value));

    setTimeout(() => {
      this.stateService.loadEstimate(this.selectedEstimateId.value);
    });
  }

  ngOnInit(): void {
  }

  ngOnDestroy() {
    this.alive = false;
  }

  onContentReady(e) {
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.dataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {  // Don't do this twice as onContentReady fires multiple times
      if (this.added) {
        this.added = false;
        setTimeout(() => {
          const cell = this.dataGrid.instance.getCellElement(this.gridRowLength, 'name');
          this.dataGrid.instance.focus(cell);
          this.dataGrid.instance.editCell(this.gridRowLength, 'name');
        }, 700);
      }
    }
  }

  onEditorPreparing(e) {
    e.editorOptions.onFocusIn = args => args.element.querySelector('.dx-texteditor-input').select();
  }

  onRowValidating(e) {

    this.isValid = true;
    const allDrawings: PhysicalDrawing[] = this.localPhysicalDrawings$.value;
    let thisDrawing: PhysicalDrawing;
    let otherDrawings: PhysicalDrawing[];
    if (e.oldData !== null) {
      otherDrawings = allDrawings.filter(d => d.id !== e.oldData.id);
      thisDrawing = { id: e.key, name: e.oldData.name, code: e.oldData.code };
    }
    else
    {
      thisDrawing = { id: e.key, name: undefined, code: undefined };
    }

    // Editing an existing row (e.newData will only contain the newly edited cell)
    if (e.newData.name !== undefined) {
      thisDrawing.name = e.newData.name;
    }

    if (e.newData.code !== undefined) {
      thisDrawing.code = e.newData.code;
    }

    if (thisDrawing.name.trim() === '') {
      e.isValid = false;
      e.newData.name = '';
    
    } else {

      e.isValid = !otherDrawings.find(d => d.name === thisDrawing.name && d.code === thisDrawing.code);
      if (!e.isValid) {
        e.errorText = 'This Drawing Name & Code have already been used';
      }
    }
    if (!e.isValid) {
      this.isValid = false;
      // workaround because sometimes the datagrid sometimes does not display the error message if it is on the last row of the grid
        let erRow = e.element.querySelector(".dx-invalid-message");  
        if (erRow) {
          e.component.getScrollable().scrollToElement(erRow);
        }
     }
    
  }

  addDrawing() {
    const newRowId = Guid.create().toString();
    const newData = { id: newRowId, name: this.createUniqueName(), code: '' };
    const pd = this.localPhysicalDrawings$.value;
    pd.push(newData);
    this.localPhysicalDrawings$.next(pd);
    this.added = true;
  }

  save() {
    this.isValid = true;
    this.dataGrid.instance.saveEditData().then(() => {
      if (this.isValid) {
        this.localPhysicalDrawings$.pipe(take(1)).subscribe(pd => {
          this.onSave.emit(this.localPhysicalDrawings$.value);
          this.onClose.emit();
        })
      }
    });
  }
  

  cancel() {
    this.onClose.emit();
  }

  deleteRow() {
    console.log('Delete not yet implemented');
  }

  createUniqueName(): string {
    let newName = 'New Drawing';
    let count = 2;
    while (this.isNameUsed(newName)) {
      newName = 'New Drawing ' + count;
      count++;
    }
    return newName;
  }

  isNameUsed(name: string): boolean {
    const allDrawings: PhysicalDrawing[] = this.localPhysicalDrawings$.value;
    return allDrawings.findIndex(d => d.name === name) >= 0;
  }
}