import { Component, Output, EventEmitter, ViewChild, OnDestroy, OnInit } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, take, takeWhile, first } from 'rxjs/operators';
import { alert } from 'devextreme/ui/dialog';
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
  public showBusy$: BehaviorSubject<boolean>;
  private selectedEstimateId: BehaviorSubject<string>;
  private selectedEstimateLoaded$: Observable<boolean>;
  public localPhysicalDrawings$: BehaviorSubject<PhysicalDrawing[]>;
  private newDrawingIds: string[] = [];
  private deletedDrawings: PhysicalDrawing[] = [];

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
    this.showBusy$ = new BehaviorSubject(true);
    this.dataSource$ = combineLatest(this.selectedEstimateLoaded$, this.localPhysicalDrawings$).pipe(map(([estimateLoaded, physicalDrawings]) => {
      this.showBusy$.next(!estimateLoaded);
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
    else {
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
      // Workaround because sometimes the datagrid sometimes does not display the error message if it is on the last row of the grid
      let erRow = e.element.querySelector(".dx-invalid-message");
      if (erRow) {
        e.component.getScrollable().scrollToElement(erRow);
      }
    }
  }

  onRowUpdating(e){
    const trimmedValue = e.newData.name.toString().trim();
    e.newData.name = trimmedValue;
  }

  addDrawing() {
    const newRowId = Guid.create().toString();
    this.newDrawingIds.push(newRowId);

    const newData = { id: newRowId, name: this.createUniqueName(), code: '' };
    const pd = this.localPhysicalDrawings$.value;
    pd.push(newData);
    this.localPhysicalDrawings$.next([...pd]);
    this.added = true;
  }

  async save() {
    this.isValid = true;

    // Commit the current cell edit
    this.dataGrid.instance.saveEditData().then(async () => {
      if (this.isValid) {
        // Before saving, perform extra check that the deleted drawings aren't used
        if (!await this.anyDeletedDrawingsInUse()) {
          this.localPhysicalDrawings$.pipe(take(1)).subscribe(pd => {
            this.onSave.emit(this.localPhysicalDrawings$.value);
            this.onClose.emit();
          });
        }
      }
    });
  }

  cancel() {
    this.onClose.emit();
  }

  async deleteRow(data, event) {
    event.stopPropagation();

    const rowIndex = data.row.rowIndex;
    const drawing: PhysicalDrawing = this.localPhysicalDrawings$.value[rowIndex];
    if (!await this.checkIfDrawingInUse(drawing, false)) {
      const pd = this.localPhysicalDrawings$.value;
      pd.splice(rowIndex, 1);
      this.localPhysicalDrawings$.next([...pd]);

      this.dataGrid.instance.deleteRow(rowIndex);
      this.deletedDrawings.push(drawing);
    }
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

  async anyDeletedDrawingsInUse(): Promise<boolean> {
    for (let drawing of this.deletedDrawings) {
      if (await this.checkIfDrawingInUse(drawing, true)) {
        return true;
      }
    }
    return false;
  }

  async checkIfDrawingInUse(drawing: PhysicalDrawing, saving: boolean): Promise<boolean> {
    let drawingInUse = false;

    if (drawing) {
      // Only need to check drawing if it isn't one that's being added
      if (this.newDrawingIds.find(id => id === drawing.id) === undefined) {
        this.showBusy$.next(true);
        drawingInUse = !await this.stateService.canDeleteDrawing(drawing.id).pipe(first()).toPromise();
        this.showBusy$.next(false);

        if (drawingInUse) {
          if (saving) {
            alert('You cannot remove drawing "' + drawing.name + '" because there are takeoffs or annotations already associated with it.',
              'Remove Drawing');
          }
          else {
            alert('You cannot remove this drawing because there are takeoffs or annotations already associated with it.',
              'Remove Drawing');
          }
        }
      }
    }

    return drawingInUse;
  }
}