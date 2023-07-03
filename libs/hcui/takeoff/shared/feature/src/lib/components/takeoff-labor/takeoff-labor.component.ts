import { Component, Input, OnDestroy, OnInit, ViewChild, forwardRef } from '@angular/core';
import { TakeoffLaborFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { createGridOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import DataSource from 'devextreme/data/data_source';

import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffLaborGridColumnDefinition } from './configuration/takeoff-labor-grid-column-definition';
import { TranslocoService } from '@ngneat/transloco';
import {
  AbstractControl,
  FormGroup,
  NG_VALIDATORS,
  ValidationErrors,
  Validator,
  ValidatorFn,
} from '@angular/forms';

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
  @Input() isEditable;
  @Input() takeoffForm: FormGroup;

  gridOptions: MEPGridOptions;
  unsubscribe$ = new Subject();
  laborArrayStore: ArrayStore;

  constructor(
    private takeoffLaborFacade: TakeoffLaborFacade,
    private columnDefinitions: TakeoffLaborGridColumnDefinition,
    private translocoService: TranslocoService
  ) {}
  validate(control: AbstractControl<any, any>): ValidationErrors {
    return null;
  }

  ngOnInit(): void {
    const validator: ValidatorFn = this.validate;
    this.takeoffForm.addValidators(validator);

    if (this.laborColumnCaption) {
      this.columnDefinitions.labor.caption = `${this.laborColumnCaption} (${this.translocoService.translate(
        'sharedTakeoffFeature.takeoffLabor.hrs'
      )})`;
    }

    if (this.isEditable) {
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
    this.gridOptions.onSaving = this.onSaving.bind(this);
  }

  onSaving(e: any) {
    const change = e.changes[0];
    if (change) {
      const laborValue = change.data.labor;
      const laborQuantityValue = change.data.laborQuantity;

      if (laborValue) {
        this.takeoffLaborFacade.updateLabor(laborValue);
      } else {
        if (laborValue === null) {
          this.takeoffLaborFacade.laborCleared();
        }
      }
      if (laborQuantityValue) {
        this.takeoffLaborFacade.updateLaborUnit(laborQuantityValue);
      } else {
        if (laborQuantityValue === null) {
          this.takeoffLaborFacade.laborUnitCleared();
        }
      }
    }
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
