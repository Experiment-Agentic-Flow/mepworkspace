import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SharedTakeoffFacade } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { EstimateLineItemService, EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { Observable, Subject, of } from 'rxjs';
import { catchError, filter, map, take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  isDestroyed$ = new Subject<void>();

  isCountDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Length)
  );

  isLengthDisabled$ = this.assemblyTakeoffFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Count)
  );

  constructor(private assemblyTakeoffFacade: AssemblyTakeoffFacade, private sharedTakeoffFacade: SharedTakeoffFacade,
    private estimateTakeoffFacade: EstimateTakeoffFacade, private estimateLineItemService: EstimateLineItemService) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);

    this.sharedTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((takeoff) => {
        this.takeoffForm.controls.description.setValue(takeoff.description, { emitEvent: false });
      });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl('description', new FormControl('', {
        validators: Validators.required,
        asyncValidators: this.isLineItemDescriptionUnique
    }));
  }

  countChanged(count) {
    this.assemblyTakeoffFacade.countChanged(count);
  }

  lengthChanged(length) {
    this.assemblyTakeoffFacade.lengthChanged(length);
  }

  descriptionChanged() {
    const trimmedDescription = this.takeoffForm.controls.description.value.trim();
    this.sharedTakeoffFacade.updateTakeoffDescription(trimmedDescription)
    this.estimateTakeoffFacade.setIsLineItemDescriptionUniqueError(false);
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
  }

  isLineItemDescriptionUnique = (control: AbstractControl): Observable<Boolean | ValidationErrors | null> => {
    return this.estimateTakeoffFacade.isLineItemDescriptionUniqueError$.pipe(
      take(1),
      map((description) => {
        return description ? { duplicate: true } : null;
      }),
      catchError(() => of(null))
    );
  }
}
