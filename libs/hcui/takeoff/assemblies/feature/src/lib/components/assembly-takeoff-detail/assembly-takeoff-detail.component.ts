import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { AssemblyType, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/shared/model';
import { AssemblyTakeoffService } from 'libs/hcui/takeoff/assemblies/data-access/src/lib/services/assembly-takeoff.service';
import { of, Subject } from 'rxjs';
import { filter, map, skip, takeUntil } from 'rxjs/operators';
import { TakeoffAssembliesFeatureStateServiceInterface } from '../../application-services/state.service';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  isDestroyed$ = new Subject<void>();

  private estimateId: string = null;
  private catalog: string;

  isCountDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Length)
  );

  isLengthDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Count)
  );

  constructor(
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private sharedTakeoffFacade: SharedTakeoffFacade,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private stateService: TakeoffAssembliesFeatureStateServiceInterface
  ) {}

  ngOnInit(): void {
    this.setupTakeoffForm();

    this.stateService.selectedEstimateId$.pipe(takeUntil(this.isDestroyed$)).subscribe((estimateId) => {
      this.estimateId = estimateId;
    });

    this.assemblyTakeoffFacade.assemblyCatalog$
      .pipe(
        filter((catalog) => !!catalog),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((catalog) => {
        this.catalog = catalog;
        this.takeoffForm.controls.description.updateValueAndValidity();
      });

      this.assemblyTakeoffFacade.assemblyType$.pipe(
        takeUntil(this.isDestroyed$),
        skip(1))
        .subscribe((assemblyType) => {
          if(!!assemblyType){
            if (assemblyType === AssemblyType.Count){
              this.sharedTakeoffFacade.measureTypeChanged(ItemMeasureType.Count);
            }
            else{
              this.sharedTakeoffFacade.measureTypeChanged(ItemMeasureType.Length);
            }
          }
        });

    this.sharedTakeoffFacade.takeoffStarted$
      .pipe(
        map((takeoff) => takeoff.description),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((description) => {
        this.takeoffForm.controls.description.setValue(description, { emitEvent: false });
      });

    this.updateTakeoffOnFormEdit();
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl(
      'description',
      new FormControl('', [], [this.customAssemblyDescriptionUnique.bind(this)])
    );
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((description) => {
      this.takeoffForm.controls.description.asyncValidator;
      this.sharedTakeoffFacade.updateTakeoffDescription(description);
    });
  }

  countChanged(count) {
    this.assemblyTakeoffFacade.countChanged(count);
  }

  lengthChanged(length) {
    this.assemblyTakeoffFacade.lengthChanged(length);
  }

  private customAssemblyDescriptionUnique(control: AbstractControl) {
    if (control.dirty || this.catalog === ContentCatalog.Custom) {
      const description = control.value;
      return this.assemblyTakeoffService
        .assemblyItemExists(this.estimateId, description)
        .pipe(map((result: boolean) => (result ? { notUniqueDescription: true } : null)));
    }

    return of(null);
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
    // Removing control to prevent existing async validators from being used
    // HON-22897 will address the root cause, at which point this code can be removed
    this.takeoffForm.removeControl('description');
  }
}
