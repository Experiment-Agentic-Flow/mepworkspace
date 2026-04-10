import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@jsverse/transloco';
import { toObservable } from '@angular/core/rxjs-interop';
import { Subject, of } from 'rxjs';
import { distinctUntilChanged, filter, map, switchMap, takeUntil, withLatestFrom } from 'rxjs/operators';
import { SharedEstimatingUserInterfaceContentModule } from '@hcworkspace/shared/estimating/user-interface/content';
import { DxNumberBoxModule } from 'devextreme-angular';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
  providers: [AssemblyFacade],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslocoModule,
    DxNumberBoxModule,
    HcuiTakeoffCoreFeatureModule,
    ItemDescriptionComponent,
    SharedEstimatingUserInterfaceContentModule,
  ],
  standalone: true,
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  @Input() assemblyCategory: AssemblyCategory;
  @Input() showDescription = true;
  @Input() showParallelRuns = false;
  private isDestroyed$ = new Subject<void>();
  private initialItemId: string;
  private initialCatalog: string;
  private initialDescription: string;

  isCountDisabled$ = this.assemblyFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Length)
  );

  isLengthDisabled$ = this.assemblyFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Count)
  );

  isClearButtonDisabled$ =  this.coreTakeoffFacade.takeoffContext$.pipe(map(takeoffContext => takeoffContext.isLinkedMeasureCommitted));
  private readonly assemblyParallelRuns$ = toObservable(this.assemblyFacade.assemblyParallelRuns);

  constructor(
    private assemblyFacade: AssemblyFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit(): void {
    this.initialCatalog = this.assemblyFacade.assemblyCatalog();

    this.setupTakeoffForm();
    this.handleAssemblyTypeChange();
    this.handleAllAbsoluteChange();
    this.handleTakeoffCountChange();
    this.handleTakeoffLengthChange();
    this.handleAssemblyParallelRunsChange();
    this.handleParallelRunsInputChange();
    this.handleCatalogChange();

    if (this.showDescription) {
      this.handleAssemblyDefinitionChange();
      this.handleDescriptionChange();
      this.updateTakeoffOnFormEdit();
    }

    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => takeoff?.catalog === Catalog.EstimateAssembly && !this.initialItemId),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((takeoff) => {
        this.initialItemId = takeoff?.itemId;
      });

      
  }

  private handleAllAbsoluteChange() {
    this.assemblyFacade.isAllAbsoluteAssembly$.pipe(takeUntil(this.isDestroyed$)).subscribe((isAllAbsoluteAssembly) => {
      this.takeoffForm.controls.allAbsolute.setValue(isAllAbsoluteAssembly, { emitEvent: true });
    });
  }

  private handleDescriptionChange() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.description),
        distinctUntilChanged((prev, curr) => prev.id === curr.id),
        map((takeoff) => takeoff.description),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((description) => {
        this.initialDescription = this.initialDescription || description;
        this.takeoffForm.controls.description.setValue(description, { emitEvent: false });
        this.takeoffForm.controls.allAbsolute.setValue(false, { emitEvent: false });
      });
  }

  private handleCatalogChange() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => this.initialCatalog != takeoff?.catalog),
        map((takeoff) => takeoff.catalog),
        distinctUntilChanged(),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((catalog) => {
        this.initialCatalog = catalog;
      });
  }

  private handleTakeoffLengthChange() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.length),
        map((activeTakeoff) => activeTakeoff.length),
        distinctUntilChanged(),
        // Check against existing to prevent propagating updates on load (occurs when editing existing takeoff)
        withLatestFrom(this.assemblyFacade.assemblyLength$),
        filter(([takeoffLength, assemblyLength]) => takeoffLength !== assemblyLength),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(([takeoffLength]) => {
        this.assemblyFacade.lengthChanged(takeoffLength);
      });
  }

  private handleTakeoffCountChange() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.count),
        map((activeTakeoff) => activeTakeoff.count),
        distinctUntilChanged(),
        withLatestFrom(this.assemblyFacade.assemblyCount$),
        filter(([takeoffCount, assemblyCount]) => takeoffCount !== assemblyCount),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(([takeoffCount]) => {
        this.assemblyFacade.countChanged(takeoffCount);
      });
  }

  private handleAssemblyParallelRunsChange() {
    this.assemblyParallelRuns$
      .pipe(
        filter((parallelRuns) => parallelRuns !== null && parallelRuns !== undefined),
        distinctUntilChanged(),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((parallelRuns) => {
        this.takeoffForm.controls.parallelRuns?.setValue(parallelRuns, { emitEvent: false });
      });
  }

  private handleParallelRunsInputChange() {
    this.takeoffForm.controls.parallelRuns?.valueChanges
      .pipe(
        filter((parallelRuns) => Number.isInteger(parallelRuns) && parallelRuns >= 1 && parallelRuns <= 100),
        distinctUntilChanged(),
        filter((parallelRuns) => parallelRuns !== this.assemblyFacade.assemblyParallelRuns()),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((parallelRuns) => {
        this.assemblyFacade.parallelRunsChanged(parallelRuns);
      });
  }

  private handleAssemblyTypeChange() {
    // We're only interested in changing the core measure when the assembly has been changed
    // it should not change when the assembly is first loaded or when it is unloaded.
    this.assemblyFacade.assemblyType$
      .pipe(
        filter((assemblyType) => !!assemblyType),
        distinctUntilChanged(),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((assemblyType) => {
        if (assemblyType === AssemblyType.Count) {
          this.coreTakeoffFacade.measureTypeChanged(ItemMeasureType.Count);
        } else if (assemblyType === AssemblyType.Length) {
          this.coreTakeoffFacade.measureTypeChanged(ItemMeasureType.Length);
        } else {
          this.coreTakeoffFacade.measureTypeChanged(ItemMeasureType.Length, true);
        }
      });
  }

  private handleAssemblyDefinitionChange() {
    this.assemblyFacade.isAssemblyDefinitionChanged$
      .pipe(
        filter((isDefinitionChanged) => !!isDefinitionChanged),
        switchMap(() => {
          this.takeoffForm.controls.description.markAsDirty();
          return this.takeoffForm.controls.description?.asyncValidator?.(this.takeoffForm.controls.description);
        }),
        filter((errors) => !!errors),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((errors) => {
        this.takeoffForm.controls.description.setErrors(errors);
      });
  }

  private setupTakeoffForm() {
    if (this.showDescription) {
      this.takeoffForm.addControl(
        'description',
        new FormControl('', [], [this.customAssemblyDescriptionUnique.bind(this)])
      );
    }

    this.takeoffForm.addControl('allAbsolute', new FormControl('', [], [this.allAbsoluteAssembly.bind(this)]));

    if (this.assemblyCategory === AssemblyCategory.Specialized) {
      this.takeoffForm.addControl('parallelRuns', new FormControl<number>(1));
    }
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((description) => {
      this.coreTakeoffFacade.descriptionUpdated(description);
      this.coreTakeoffFacade.generateNewItemId();
    });
  }

  private customAssemblyDescriptionUnique(control: AbstractControl) {
    const currentDescription = control.value?.trim();

    // Skip validation if initial state not loaded or control pristine / empty value
    if (!control.dirty || !this.initialCatalog || !this.initialDescription || !currentDescription) {
      return of(null);
    }

    // Rule 1: Catalog assemblies must have modified description
    if (this.initialCatalog !== Catalog.EstimateAssembly && this.initialDescription === currentDescription) {
      return of({ notUniqueDescription: true });
    }

    // Rule 2: Check uniqueness for custom assemblies or modified catalog assemblies that are being updated to custom
    return this.assemblyTakeoffService
      .assemblyItemExists(this.estimatesApi.selectedEstimateId(), currentDescription, this.initialItemId)
      .pipe(map((exists: boolean) => (exists ? { notUniqueDescription: true } : null)));
  }

  private allAbsoluteAssembly(control: AbstractControl) {
    const isAllAbsolute = control.value === true;
    if (isAllAbsolute) {
      return of({ invalid: true, required: true });
    }
    return of(null);
  }

  ngOnDestroy() {
    this.isDestroyed$.next();
    // Removing control to prevent previously registered async validators from being re-used
    // HON-22897 will address the root cause, at which point this code can be removed
    if (this.takeoffForm.contains('description')) {
      this.takeoffForm.removeControl('description');
    }

    if (this.takeoffForm.contains('parallelRuns')) {
      this.takeoffForm.removeControl('parallelRuns');
    }

    this.takeoffForm.removeControl('allAbsolute');
  }
}
