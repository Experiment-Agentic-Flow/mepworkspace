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

  // https://www.devexpress.com/Support/Center/Question/Details/T665541/datagrid-how-to-select-all-text-in-editor
  // https://stackblitz.com/edit/angular-5m1gyj?file=src%2Fapp%2Fapp.component.html
  // https://www.devexpress.com/Support/Center/Question/Details/T494474/dxdatagrid-how-to-select-all-text-when-a-cell-is-focused
  onEditorPreparing(e) {
    if (e.parentType === "dataRow") {
      e.editorOptions.onFocusIn = function (args) {
        args.element.querySelector('.dx-texteditor-input').select();
      }
    }
  }

  onRowValidating(e) {
    const drawings: PhysicalDrawing[] = this.dataGrid.instance.getDataSource().items();
    for (let d of drawings) {
      if (e.oldData && d.id !== e.oldData.id) {
        if (e.newData.name) {
          if (e.newData.name === d.name && e.oldData.code === d.code) {
            e.isValid = false;
            break;
          }
        }
        else if (e.newData.code) {
          if (e.newData.code === d.code && e.oldData.name === d.name) {
            e.isValid = false;
            break;
          }
        }
      }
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
    this.LoadDataGrid();  // Reset the store
    this.onCancel.emit();
  }

  deleteRow() {
    console.log('Delete not yet implemented');
  }
}