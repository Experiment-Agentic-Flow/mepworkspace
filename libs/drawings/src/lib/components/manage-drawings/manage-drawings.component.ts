import { Component, OnDestroy, Output, EventEmitter, ViewChild } from '@angular/core';
import { Observable, Subscription, BehaviorSubject, combineLatest } from 'rxjs';
import { map } from 'rxjs/operators';
import { Guid } from 'guid-typescript';

import { PhysicalDrawing } from '@hcworkspace/persist';
import { StateService } from '../../application-services/state.service';
import { DxDataGridComponent } from 'devextreme-angular';

@Component({
  selector: 'mep-manage-drawings',
  templateUrl: './manage-drawings.component.html',
  styleUrls: ['./manage-drawings.component.scss']
})
export class ManageDrawingsComponent implements OnDestroy {
  public dataSource$: Observable<PhysicalDrawing[]>;
  public showBusy$: Observable<boolean>;
  private selectedEstimateIdSub: Subscription;
  private selectedEstimateId: BehaviorSubject<string>;
  private selectedEstimateLoaded$: Observable<boolean>;
  private physicalDrawings$: Observable<PhysicalDrawing[]>;
  private newRowId;

  @ViewChild('physicalDrawingsGrid', { static: false }) dataGrid: DxDataGridComponent;

  @Output() onSave = new EventEmitter<PhysicalDrawing[]>();
  @Output() onCancel = new EventEmitter<void>();

  constructor(private stateService: StateService) {
    this.selectedEstimateId = new BehaviorSubject('');
    this.selectedEstimateLoaded$ = this.stateService.selectedEstimateLoaded$;
    this.physicalDrawings$ = this.stateService.physicalDrawings$;
    this.showBusy$ = this.selectedEstimateLoaded$.pipe(map(v => !v));

    // this.dataSource$ = this.physicalDrawings$.pipe(map(pd => [...pd]));
    this.dataSource$ = combineLatest(this.selectedEstimateLoaded$, this.physicalDrawings$).pipe(map(([estimateLoaded, physicalDrawings])=> {
      return estimateLoaded===true ? [...physicalDrawings] : [];
    }));


    this.selectedEstimateIdSub = this.stateService.selectedEstimateId$.subscribe(value => this.selectedEstimateId.next(value));
    this.stateService.loadEstimate(this.selectedEstimateId.value);
  }

  ngOnDestroy(): void {
    if (this.selectedEstimateIdSub) {
      this.selectedEstimateIdSub.unsubscribe();
    }
  }

  onInitNewRow(e) {
    this.newRowId = Guid.create().toString();
    e.data.id = this.newRowId;
    e.data.name = 'New Drawing';
    e.data.code = '';
  }

  onRowInserted(e) {
    this.dataGrid.focusedRowKey = this.newRowId;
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
    else
    {
      // Editing an existing row (e.newData will only contain the newly edited cell)
      e.isValid = !otherDrawings.find(d => d.name === thisDrawing.name && d.code === thisDrawing.code);
    }

    if (!e.isValid) {
      e.errorText = 'This Name & Code has already been used';
    }
  }

  addDrawing() {
    this.dataGrid.instance.addRow();
  }

  save() {
    const dataItems: PhysicalDrawing[] = this.dataGrid.instance.getDataSource().items();
    this.onSave.emit(dataItems);
    this.onCancel.emit();  // Close the popup
  }

  cancel() {
    this.onCancel.emit();
  }

  deleteRow() {
    console.log('Delete not yet implemented');
  }
}