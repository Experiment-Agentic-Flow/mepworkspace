import { Component, Input, OnDestroy, OnInit, ViewChild, forwardRef } from '@angular/core';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';

import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import { AbstractControl, FormGroup, NG_VALIDATORS, ValidationErrors, Validator, ValidatorFn } from '@angular/forms';

import ArrayStore from 'devextreme/data/array_store';

@Component({
  selector: 'mep-takeoff-labor',
  templateUrl: './takeoff-labor.component.html',
  styleUrls: ['./takeoff-labor.component.scss'],
  providers: [
    TakeoffLaborGridColumnDefinition,
    {
      provide: NG_VALIDATORS,
      useExisting: TakeoffLaborComponent,
      multi: true,
    },
  ],
})
export class TakeoffLaborComponent implements OnInit, OnDestroy, Validator {
  @Input() laborColumnCaption: string = null;
  @Input() showLaborQuantity: boolean = true;
  @Input() isEditable = false;
  @Input() takeoffForm: FormGroup;

  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject();
  laborArrayStore: ArrayStore;
  private cellEditDataField = '';

  constructor(
    private takeoffLaborFacade: TakeoffLaborFacade,
    private columnDefinitions: TakeoffLaborGridColumnDefinition,
    private translocoService: TranslocoService
  ) {}
  
  validate(control: AbstractControl<any, any>): ValidationErrors {
    return null;
  }

  ngOnInit(): void {
    if (this.laborColumnCaption) {
      this.columnDefinitions.labor.caption = `${this.laborColumnCaption} (${this.translocoService.translate(
        'sharedTakeoffFeature.takeoffLabor.hrs'
      )})`;
    }

    if (this.isEditable) {
      const validator: ValidatorFn = this.validate;
      this.takeoffForm.addValidators(validator);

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
    });
  }

  private setupGridOptions() {
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.allowColumnReordering = false;
    this.gridOptions.allowColumnResizing = false;
    this.gridOptions.onRowUpdating = this.onRowUpdating.bind(this);
    this.gridOptions.onEditingStart = this.onEditingStart.bind(this);
  }

  private onEditingStart = (e) => {
    this.cellEditDataField = e.column.dataField;
  };

  onRowUpdating(e: any) {
    const newData = e.newData;
    switch (this.cellEditDataField) {
      case this.columnDefinitions.labor.dataField:
        if (newData.labor === null) {
          this.takeoffLaborFacade.laborCleared(newData.labor);
        } else {
          this.takeoffLaborFacade.updateLabor(newData.labor);
        }
        break;
      case this.columnDefinitions.laborQuantity.dataField:
        if (newData.laborQuantity === null) {
          this.takeoffLaborFacade.laborUnitCleared(newData.laborQuantity);
        } else {
          this.takeoffLaborFacade.updateLaborUnit(newData.laborQuantity);
        }
        break;
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
