import { Component, OnInit, OnDestroy, AfterViewInit, Output, EventEmitter, ViewChild } from '@angular/core';
import { Observable, Subscription, BehaviorSubject } from 'rxjs';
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
export class ManageDrawingsComponent implements OnInit, AfterViewInit, OnDestroy {
  public dataSource$: Observable<PhysicalDrawing[]>;
  private selectedEstimateIdSub: Subscription;
  private selectedEstimateId: BehaviorSubject<string>;
  private newRowId;

  @ViewChild('physicalDrawingsGrid', { static: false }) dataGrid: DxDataGridComponent;

  @Output() onSave = new EventEmitter<PhysicalDrawing[]>();
  @Output() onCancel = new EventEmitter<void>();

  constructor(private stateService: StateService) {
    this.selectedEstimateId = new BehaviorSubject('');
    this.dataSource$ = this.stateService.physicalDrawings$.pipe(map(pd => [...pd]));
  }

  ngOnInit() { }

  ngAfterViewInit(): void {
    this.LoadDataGrid();
  }

  LoadDataGrid() {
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
    const otherDrawings = e.oldData ? allDrawings.filter(d => d.id != e.oldData.id) : allDrawings;

    e.isValid = !otherDrawings
      .find(d => d.name === e.newData.name && d.code === e.newData.code);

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
    this.LoadDataGrid();  // Reset the store
    this.onCancel.emit();
  }

  deleteRow() {
    console.log('Delete not yet implemented');
  }
}