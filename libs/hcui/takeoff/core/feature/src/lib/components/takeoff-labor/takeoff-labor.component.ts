import { Component, Input, OnDestroy, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { FormBuilder, FormGroup, NG_VALIDATORS, ValidationErrors, Validator, ValidatorFn } from '@angular/forms';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { MEPGridComponent, MEPGridOptions, createGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService } from '@jsverse/transloco';
import ArrayStore from 'devextreme/data/array_store';
import DataSource from 'devextreme/data/data_source';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';

@Component({
  selector: 'mep-takeoff-labor',
  templateUrl: './takeoff-labor.component.html',
  styleUrls: ['./takeoff-labor.component.scss'],
  providers: [
    TakeoffLaborFacade,
    TakeoffLaborGridColumnDefinition,
    {
      provide: NG_VALIDATORS,
      useExisting: TakeoffLaborComponent,
      multi: true,
    },
  ],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class TakeoffLaborComponent implements OnInit, OnDestroy, Validator {
  @Input() laborColumnCaption: string = null;
  @Input() showLaborQuantity = true;
  @Input() isEditable = false;
  @Input() takeoffForm: FormGroup;
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject<void>();

  private laborArrayStore: ArrayStore;
  private cellEditDataField = '';
  private readonly formControlName = 'takeoffLabor';
  private isLaborInvalid = false;

  constructor(
    private takeoffLaborFacade: TakeoffLaborFacade,
    private columnDefinitions: TakeoffLaborGridColumnDefinition,
    private translocoService: TranslocoService,
    private formBuilder: FormBuilder
  ) {
    this.validate = this.validate.bind(this);
  }

  validate(): ValidationErrors {
    return this.isLaborInvalid ? { invalid: true } : null;
  }

  ngOnInit(): void {
    if (this.laborColumnCaption) {
      this.columnDefinitions.labor.caption = `${this.laborColumnCaption} (${this.translocoService.translate(
        'coreTakeoffFeature.takeoffLabor.hrs'
      )})`;
    }

    if (this.isEditable) {
      const laborForm = this.formBuilder.group({});
      this.takeoffForm.addControl(this.formControlName, laborForm);
      const validator: ValidatorFn = this.validate;
      this.takeoffForm.controls.takeoffLabor.addValidators(validator);

      this.columnDefinitions.labor.allowEditing = true;
      this.columnDefinitions.laborQuantity.allowEditing = true;
    }
    const columnsList = this.showLaborQuantity
      ? [this.columnDefinitions.labor, this.columnDefinitions.laborQuantity, this.columnDefinitions.laborTotal]
      : [this.columnDefinitions.labor, this.columnDefinitions.laborTotal];

    if (!this.showLaborQuantity) {
      this.columnDefinitions.labor.width = '50%';
      this.columnDefinitions.laborTotal.width = '50%';
    }

    this.laborArrayStore = new ArrayStore();
    this.gridOptions = createGridOptions({
      columns: columnsList,
      dataSource: new DataSource({ store: this.laborArrayStore }),
    });
    this.setupGridOptions();

    this.takeoffLaborFacade.takeoffLabor$.pipe(takeUntil(this.unsubscribe$)).subscribe((takeoffLabor) => {
      this.gridOptions.dataSource = [
        { labor: takeoffLabor.labor, laborQuantity: takeoffLabor.laborQuantity, laborTotal: takeoffLabor.laborTotal },
      ];
      this.mepGrid?.dxGrid?.instance.refresh();
    });
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.selection.mode = 'none';
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.allowColumnResizing = false;
    this.gridOptions.onRowUpdating = this.onRowUpdating.bind(this);
    this.gridOptions.onEditingStart = this.onEditingStart.bind(this);
    this.gridOptions.onRowValidating = this.onRowValidating.bind(this);
    this.gridOptions.onKeyDown = this.onKeyDown.bind(this);
    if (this.gridOptions.editing?.mode === 'cell') {
      this.gridOptions.onEditorPreparing = this.onEditorPreparing.bind(this);
    }
  }

  onEditingStart = (e) => {
    this.cellEditDataField = e.column.dataField;
  };

  onEditorPreparing = (evt) => {
    if (evt.parentType === 'dataRow') {
      evt.editorOptions.onFocusOut = function (e: any) {
        if (evt.component.hasEditData()) {
          evt.component.saveEditData();
        }
      };
    }
  };

  onRowUpdating(e: any) {
    const newData = e.newData;
    switch (this.cellEditDataField) {
      case this.columnDefinitions.labor.dataField:
        if (newData.labor === null) {
          this.takeoffLaborFacade.laborHoursCleared();
        } else {
          this.takeoffLaborFacade.laborHoursUpdated(newData.labor);
        }
        break;
      case this.columnDefinitions.laborQuantity.dataField:
        if (newData.laborQuantity === null) {
          this.takeoffLaborFacade.laborQuantityCleared();
        } else {
          this.takeoffLaborFacade.laborQuantityUpdated(newData.laborQuantity);
        }
        break;
    }
  }

  onRowValidating(e) {
    this.isLaborInvalid = !e.isValid;
    this.takeoffForm.controls.takeoffLabor.updateValueAndValidity();
  }

  onKeyDown = (e) => {
    if (e.event.key === 'Escape') {
      this.isLaborInvalid = false;
      this.takeoffForm.controls.takeoffLabor.updateValueAndValidity();
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
