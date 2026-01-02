import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Subject, of } from 'rxjs';
import {
  distinctUntilChanged,
  filter,
  map,
  pairwise,
  skip,
  takeUntil,
  tap,
} from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
  providers: [AssemblyFacade],
  standalone: false,
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  @Input() assemblyCategory: AssemblyCategory;
  isDestroyed$ = new Subject<void>();
  initialDescription: string;
  private originalItemId: string = null;

  isCountDisabled$ = this.assemblyFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Length)
  );

  isLengthDisabled$ = this.assemblyFacade.assemblyType$.pipe(
    map((assemblyType) => assemblyType === AssemblyType.Count)
  );

  constructor(
    private assemblyFacade: AssemblyFacade,
    private coreTakeoffFacade: CoreTakeoffFacade,
    private assemblyTakeoffService: AssemblyTakeoffService,
    private estimatesApi: EstimatesApi
  ) {}

  ngOnInit(): void {
    this.setupTakeoffForm();
    this.validateDescriptionOnCatalogChange();
    this.syncMeasureTypeWithAssemblyType();

    this.assemblyFacade.isAllAbsoluteAssembly$.pipe(takeUntil(this.isDestroyed$)).subscribe((isAllAbsoluteAssembly) => {
      this.takeoffForm.controls.allAbsolute.setValue(isAllAbsoluteAssembly, { emitEvent: true });
    });

    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.description),
        distinctUntilChanged((prev, curr) => prev.id === curr.id),
        map((takeoff) => takeoff.description),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((description) => {
        if (!this.initialDescription) {
          this.initialDescription = description;
        }

        this.takeoffForm.controls.description.setValue(description, { emitEvent: false });
        this.takeoffForm.controls.allAbsolute.setValue(false, { emitEvent: false });
      });

    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => takeoff?.catalog === Catalog.EstimateAssembly),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((takeoff) => {
        if (!this.originalItemId) {
          this.originalItemId = takeoff?.itemId;
        }
      });

    this.handleCountChanges();
    this.handleLengthChanges();
    this.updateTakeoffOnFormEdit();
  }

  private handleLengthChanges() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.length),
        distinctUntilChanged((previous, current) => previous.length == current.length), // Loose comparison to avoid triggering on both undefined and null
        skip(1), // Skip the initial value to avoid triggering on load
        takeUntil(this.isDestroyed$)
      )
      .subscribe((activeTakeoff) => {
        this.assemblyFacade.lengthChanged(activeTakeoff.length);
      });
  }

  private handleCountChanges() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.count),
        distinctUntilChanged((previous, current) => previous.count == current.count), // Loose comparison to avoid triggering on both undefined and null
        skip(1), // Skip the initial value to avoid triggering on load
        takeUntil(this.isDestroyed$)
      )
      .subscribe((activeTakeoff) => {
        this.assemblyFacade.countChanged(activeTakeoff.count);
      });
  }

  private syncMeasureTypeWithAssemblyType() {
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

  private validateDescriptionOnCatalogChange() {
    // We're only interested in changing the core measure when the assembly has been changed
    // it should not change when the assembly is first loaded or when it is unloaded.
    // This may be better handled within an effect using a core action "changeMeasureType"
    this.assemblyFacade.assemblyCatalog$
      .pipe(
        filter((catalog) => !!catalog),
        pairwise(), // process pairs of values to detect transitions
        filter(
          ([prevCatalog, currCatalog]) =>
            // Only interested when changing from assembly catalog to estimate assembly
            (prevCatalog === Catalog.Assemblies || prevCatalog === Catalog.AssemblyLibrary) &&
            currCatalog === Catalog.EstimateAssembly
        ),
        // Only proceed if description has not been changed from its initial value
        filter(() => this.initialDescription == this.takeoffForm.controls.description.value),
        takeUntil(this.isDestroyed$)
      )
      .subscribe(() => {
        this.takeoffForm.controls.description?.setErrors({ notUniqueDescription: true });
      });
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl(
      'description',
      new FormControl('', [], [this.customAssemblyDescriptionUnique.bind(this)])
    );

    this.takeoffForm.addControl('allAbsolute', new FormControl('', [], [this.allAbsoluteAssembly.bind(this)]));
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((description) => {
      this.takeoffForm.controls.description.asyncValidator;
      this.coreTakeoffFacade.descriptionUpdated(description);
      this.coreTakeoffFacade.generateNewItemId();
    });
  }

  private customAssemblyDescriptionUnique(control: AbstractControl) {
    const description = control.value;

    if (control.dirty && description && description !== this.initialDescription) {
      return this.assemblyTakeoffService
        .assemblyItemExists(this.estimatesApi.selectedEstimateId(), description, this.originalItemId)
        .pipe(map((result: boolean) => (result ? { notUniqueDescription: true } : null)));
    }

    return of(null);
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
    // Removing control to prevent existing async validators from being used
    // HON-22897 will address the root cause, at which point this code can be removed
    this.takeoffForm.removeControl('description');
    this.takeoffForm.removeControl('allAbsolute');
  }
}
