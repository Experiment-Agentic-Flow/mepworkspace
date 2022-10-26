import { Component, Output, EventEmitter, ViewChild, OnDestroy, OnInit } from '@angular/core';
import { Observable, BehaviorSubject, combineLatest } from 'rxjs';
import { map, take, takeWhile, first } from 'rxjs/operators';
import { alert, custom } from 'devextreme/ui/dialog';
import { Guid } from 'guid-typescript';
import { StateService } from '../../application-services/state.service';
import { DxDataGridComponent } from 'devextreme-angular';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { TranslocoService } from '@ngneat/transloco';
import cloneDeep from 'lodash/cloneDeep';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';

@Component({
  selector: 'mep-manage-drawings',
  templateUrl: './manage-drawings.component.html',
  styleUrls: ['./manage-drawings.component.scss'],
})
export class ManageDrawingsComponent implements OnInit, OnDestroy {
  alive = true;
  added = false;
  gridRowLength: number;

  public dataSource$: Observable<PhysicalDrawing[]>;
  public showBusy$: BehaviorSubject<boolean>;
  private selectedEstimateId: BehaviorSubject<string>;
  private selectedEstimateLoaded$: Observable<boolean>;
  public localPhysicalDrawings$: BehaviorSubject<PhysicalDrawing[]>;
  private newDrawingIds: string[] = [];
  private deletedDrawings: PhysicalDrawing[] = [];

  @ViewChild('physicalDrawingsGrid') dataGrid: DxDataGridComponent;

  @Output() saveClicked = new EventEmitter<PhysicalDrawing[]>();
  @Output() cancelClicked = new EventEmitter<void>();

  constructor(private stateService: StateService, private translocoService: TranslocoService) {
    this.selectedEstimateId = new BehaviorSubject('');
    this.selectedEstimateLoaded$ = this.stateService.selectedEstimateLoaded$;
    this.localPhysicalDrawings$ = new BehaviorSubject(undefined);
    this.stateService.physicalDrawings$
      .pipe(
        takeWhile(() => this.alive),
        map((items) => cloneDeep(items))
      )
      .subscribe((pd) => {
        this.localPhysicalDrawings$.next(pd);
      });
    this.showBusy$ = new BehaviorSubject(true);
    this.dataSource$ = combineLatest([this.selectedEstimateLoaded$, this.localPhysicalDrawings$]).pipe(
      map(([estimateLoaded, physicalDrawings]) => {
        setTimeout(() => {
          this.showBusy$.next(!estimateLoaded);
        });

        return estimateLoaded ? [...physicalDrawings] : [];
      })
    );
    this.stateService.selectedEstimateId$.pipe(take(1)).subscribe((value) => this.selectedEstimateId.next(value));

    setTimeout(() => {
      this.stateService.loadEstimate(this.selectedEstimateId.value);
    });
  }

  dialogFns: DialogFnsType = { alert, custom };

  onRowValidating(e) {
    e.isValid = true;
    e.errorText = '';

    const name = e.newData.name === undefined ? e.oldData.name : e.newData.name.trim();
    const code = e.newData.code === undefined ? e.oldData.code : e.newData.code.trim();

    const matched = this.localPhysicalDrawings$.value.filter(
      (d) => d.id !== e.key && d.name === name && d.code === code
    );

    if (matched.length > 0) {
      e.isValid = false;
      e.errorText = this.translocoService.translate('drawingsFeature.takeoff.drawingPopup.uniqueDrawingName');
    } else if (name === '') {
      e.isValid = false;
    }
  }

  ngOnInit(): void {}

  ngOnDestroy() {
    this.alive = false;
  }

  onContentReady(e) {
    const gridRowLengthCurrent = this.gridRowLength - 1;
    this.gridRowLength = this.dataGrid.instance.totalCount() - 1;
    if (this.gridRowLength !== gridRowLengthCurrent) {
      // Don't do this twice as onContentReady fires multiple times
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
    e.editorOptions.onFocusIn = (args) => args.element.querySelector('.dx-texteditor-input').select();
  }

  onRowUpdating(e) {
    if (e.newData.name) {
      e.newData.name = e.newData.name.trim();
    }
    if (e.newData.code) {
      e.newData.code = e.newData.code.trim();
    }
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
    // Try to commit the current cell edit before saving
    return this.dataGrid.instance.saveEditData().then(async () => {
      if (!this.dataGrid.instance.hasEditData() && !(await this.anyDeletedDrawingsInUse())) {
        this.saveClicked.emit(this.localPhysicalDrawings$.value);
        this.cancelClicked.emit();
      }
    });
  }

  cancel() {
    //this.dataGrid.instance.cancelEditData();
    this.cancelClicked.emit();
  }

  async deleteRow(e: any, event) {
    this.dataGrid.instance.saveEditData(); // Commit any changes to the current row first

    if (!(await this.checkIfDrawingInUse(e.row.data, false))) {
      const localDrawings = this.localPhysicalDrawings$.value;
      const targetIndex = localDrawings.findIndex((drawing) => drawing.id === e.row.data.id);
      localDrawings.splice(targetIndex, 1);
      this.localPhysicalDrawings$.next([...localDrawings]);

      this.dataGrid.instance.deleteRow(e.row.rowIndex);
      this.deletedDrawings.push(e.row.data);
    }
  }

  createUniqueName(): string {
    let newName = 'New drawing';
    let count = 2;
    while (this.isNameUsed(newName)) {
      newName = 'New drawing ' + count;
      count++;
    }
    return newName;
  }

  isNameUsed(name: string): boolean {
    const allDrawings: PhysicalDrawing[] = this.localPhysicalDrawings$.value;
    return allDrawings.findIndex((d) => d.name === name) >= 0;
  }

  async anyDeletedDrawingsInUse(): Promise<boolean> {
    for (const drawing of this.deletedDrawings) {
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
      if (this.newDrawingIds.find((id) => id === drawing.id) === undefined) {
        this.showBusy$.next(true);
        drawingInUse = !(await this.stateService.canDeleteDrawing(drawing.id).pipe(first()).toPromise());
        this.showBusy$.next(false);

        if (drawingInUse) {
          if (saving) {
            this.dialogFns.alert(
              this.translocoService.translate('drawingsFeature.takeoff.drawingPopup.removeSavedDrawingFirstPart') +
                ` "${drawing.name}" ` +
                this.translocoService.translate('drawingsFeature.takeoff.drawingPopup.removeSavedDrawingSecondPart'),
              this.translocoService.translate('drawingsFeature.takeoff.drawingPopup.removeDrawing')
            );
          } else {
            this.dialogFns.alert(
              this.translocoService.translate('drawingsFeature.takeoff.drawingPopup.removeInUseDrawing'),
              this.translocoService.translate('drawingsFeature.takeoff.drawingPopup.removeDrawing')
            );
          }
        }
      }
    }

    return drawingInUse;
  }
}
