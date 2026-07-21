import { Component, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toObservable } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { ReactiveFormsModule } from '@angular/forms';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@jsverse/transloco';
import { combineLatest, Subject, of } from 'rxjs';
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  switchMap,
  take,
  takeUntil,
  withLatestFrom,
} from 'rxjs/operators';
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
  @Input() isEditMode = false;
  @Input() showDescription = true;
  private isDestroyed$ = new Subject<void>();
  private originalItemId: string;
  private initialCatalog: string;
  private initialDescription: string;
  private readonly sharedGraphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);

  private readonly takeoffEditingDisabled$ = toObservable(this.sharedGraphicalTakeoffApi.takeoffEditingDisabled);

  readonly isCountDisabled$ = combineLatest([this.assemblyFacade.assemblyType$, this.takeoffEditingDisabled$]).pipe(
    map(([assemblyType, takeoffEditingDisabled]) => assemblyType === AssemblyType.Length || takeoffEditingDisabled),
    distinctUntilChanged()
  );

  readonly isLengthDisabled$ = combineLatest([this.assemblyFacade.assemblyType$, this.takeoffEditingDisabled$]).pipe(
    map(([assemblyType, takeoffEditingDisabled]) => assemblyType === AssemblyType.Count || takeoffEditingDisabled),
    distinctUntilChanged()
  );

  assemblyKey$ = this.assemblyFacade.assemblyKey$;

  private readonly coreTakeoffApi = inject(CoreTakeoffApi);

  constructor(
    private assemblyFacade: AssemblyFacade,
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
    this.handleCatalogChange();

    if (this.showDescription) {
      this.handleAssemblyDefinitionChange();
      this.handleDescriptionChange();
      this.updateTakeoffOnFormEdit();
    }

    this.coreTakeoffApi.activeTakeoff$
      .pipe(
        filter((takeoff) => takeoff?.catalog === Catalog.EstimateAssembly && !this.originalItemId),
        takeUntil(this.isDestroyed$),
        take(1)
      )
      .subscribe((takeoff) => {
        this.originalItemId = takeoff?.itemId;
      });
  }

  private handleAllAbsoluteChange() {
    this.assemblyFacade.isAllAbsoluteAssembly$.pipe(takeUntil(this.isDestroyed$)).subscribe((isAllAbsoluteAssembly) => {
      this.takeoffForm.controls.allAbsolute.setValue(isAllAbsoluteAssembly, { emitEvent: true });
    });
  }

  private handleDescriptionChange() {
    this.coreTakeoffApi.activeTakeoff$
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
    this.coreTakeoffApi.activeTakeoff$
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
    this.coreTakeoffApi.activeTakeoff$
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
    this.coreTakeoffApi.activeTakeoff$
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
          this.coreTakeoffApi.measureTypeChanged(ItemMeasureType.Count);
        } else if (assemblyType === AssemblyType.Length) {
          this.coreTakeoffApi.measureTypeChanged(ItemMeasureType.Length);
        } else {
          this.coreTakeoffApi.measureTypeChanged(ItemMeasureType.Length, true);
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
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((description) => {
      this.coreTakeoffApi.descriptionUpdated(description);
      this.coreTakeoffApi.generateNewItemId();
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

    // Rule 2: Check uniqueness for custom assemblies or modified catalog assemblies.
    // Single-instance audit trail behavior:
    // - Edit existing instance: keep using originalItemId so the current assembly is excluded from duplicate check.
    //   This allows editing the same assembly (with any changes) without a false "not unique" error.
    // - Takeoff same assembly again: use the latest generated itemId so this is treated as a new instance,
    //   and duplicate description validation is correctly enforced.
    return this.coreTakeoffApi.activeTakeoff$.pipe(
      debounceTime(0),
      take(1),
      switchMap((takeoff) => {
        return this.assemblyTakeoffService.assemblyItemExists(
          this.estimatesApi.selectedEstimateId(),
          currentDescription,
          this.isEditMode ? this.originalItemId : takeoff.itemId
        );
      }),
      map((exists: boolean) => (exists ? { notUniqueDescription: true } : null))
    );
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

    this.takeoffForm.removeControl('allAbsolute');
  }
}
