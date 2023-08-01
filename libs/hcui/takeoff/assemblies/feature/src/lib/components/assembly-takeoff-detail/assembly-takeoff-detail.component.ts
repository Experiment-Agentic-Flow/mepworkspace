import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, AsyncValidatorFn, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { AssemblyType, Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { AssemblyTakeoffService } from 'libs/hcui/takeoff/assemblies/data-access/src/lib/services/assembly-takeoff.service';
import { Observable, Subject, of } from 'rxjs';
import { catchError, filter, map, skip, take, takeUntil } from 'rxjs/operators';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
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
  private catalog: string = null;
  private validationErrorState;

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
    this.stateService.selectedEstimateId$.pipe(takeUntil(this.isDestroyed$)).subscribe((estimationId) => {
      this.estimateId = estimationId;
    });

    this.assemblyTakeoffFacade.assemblyCatalog$.pipe(takeUntil(this.isDestroyed$)).subscribe((assemblyCatalog) => {
      this.catalog = assemblyCatalog;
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

    this.setupTakeoffForm();

    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.description.setValue(takeoff.description ?? '', { emitEvent: false });
      });

    this.updateTakeoffOnFormEdit();
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl('', [Validators.required]));
    this.setUniqueDescriptionValidator(this.takeoffForm.controls.description);
  }

  private setUniqueDescriptionValidator(control: AbstractControl) {
    control.addAsyncValidators(
      this.customAssemblyDescriptionUnique(this.takeoffForm, this.assemblyTakeoffService, this.estimateId)
    );
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((description) => {
      this.sharedTakeoffFacade.updateTakeoffDescription(description);
    });
  }

  countChanged(count) {
    this.assemblyTakeoffFacade.countChanged(count);
  }

  lengthChanged(length) {
    this.assemblyTakeoffFacade.lengthChanged(length);
  }

  private customAssemblyDescriptionUnique(
    form: FormGroup,
    validationService: AssemblyTakeoffService,
    estimateId: string
  ): AsyncValidatorFn {
    return (): Observable<ValidationErrors | null> => {
      form.controls.description.setErrors(null);

      const description = form.controls.description.value;

      if (description === '' || this.catalog === Catalog.Assemblies) {
        return of(null);
      }

      return validationService.assemblyItemExists(estimateId, description).pipe(
        map((result: boolean) => {
          this.validationErrorState = result ? { notUniqueDescription: true } : null;
          return this.validationErrorState;
        })
      );
    };
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }
}
