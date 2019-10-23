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

  public dataSource$: Observable<PhysicalDrawing[]>;
  public showBusy$: Observable<boolean>;
  private selectedEstimateId: BehaviorSubject<string>;
  private selectedEstimateLoaded$: Observable<boolean>;
  private physicalDrawings$: BehaviorSubject<PhysicalDrawing[]>;

  @ViewChild('physicalDrawingsGrid', { static: false }) dataGrid: DxDataGridComponent;

  @Output() onSave = new EventEmitter<PhysicalDrawing[]>();
  @Output() onCancel = new EventEmitter<void>();

  constructor(private stateService: StateService) {
    this.selectedEstimateId = new BehaviorSubject('');
    this.selectedEstimateLoaded$ = this.stateService.selectedEstimateLoaded$;
    this.physicalDrawings$ = new BehaviorSubject(undefined);
    this.stateService.physicalDrawings$.pipe(takeWhile(() => this.alive)).subscribe(pd => {
      this.physicalDrawings$.next(pd);
    });
    this.showBusy$ = this.selectedEstimateLoaded$.pipe(map(v => !v));
    this.dataSource$ = combineLatest(this.selectedEstimateLoaded$, this.physicalDrawings$).pipe(map(([estimateLoaded, physicalDrawings]) => {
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
    const allDrawings: PhysicalDrawing[] = e.component.getDataSource().items();
    const otherDrawings = e.oldData ? allDrawings.filter(d => d.id !== e.oldData.id) : allDrawings;
    const thisDrawing = { id: e.key, name: e.oldData ? e.oldData.name : '', code: e.oldData ? e.oldData.code : '' };
    if (e.newData.name) {
      thisDrawing.name = e.newData.name;
    }
    if (e.newData.code) {
      thisDrawing.code = e.newData.code;
    }

    if (e.newData.id) {
      // Inserting a new row (e.newData will contain the full record)
      e.isValid = !allDrawings.find(d => d.name === thisDrawing.name && d.code === thisDrawing.code);
    }
    else {
      // Editing an existing row (e.newData will only contain the newly edited cell)
      e.isValid = !otherDrawings.find(d => d.name === thisDrawing.name && d.code === thisDrawing.code);
    }

    if (!e.isValid) {
      e.errorText = 'This Name & Code has already been used';
    }
  }

  addDrawing() {
    const newRowId = Guid.create().toString();
    const newData = { id: newRowId, name: 'New Drawing', code: '' };
    this.physicalDrawings$.pipe(take(1)).subscribe(pd => {
      pd.push(newData);
      this.physicalDrawings$.next(pd);
      this.added = true;
    });
  }

  save() {
    this.dataGrid.instance.saveEditData();  // Commits the current cell edit

    this.physicalDrawings$.pipe(take(1)).subscribe(pd => {
      this.onSave.emit(pd);
      this.onCancel.emit();  // Close the popup
    });
  }

  cancel() {
    this.onCancel.emit();
  }

  deleteRow() {
    console.log('Delete not yet implemented');
  }
}