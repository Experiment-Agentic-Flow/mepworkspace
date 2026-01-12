import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormControl, FormGroup } from '@angular/forms';
import { AssemblyCategory, AssemblyType, Catalog, ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade, AssemblyTakeoffService } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { Subject, of } from 'rxjs';
import { distinctUntilChanged, filter, map, takeUntil, tap } from 'rxjs/operators';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';

@Component({
  selector: 'mep-assembly-takeoff-detail',
  templateUrl: './assembly-takeoff-detail.component.html',
  styleUrls: ['./assembly-takeoff-detail.component.scss'],
  providers: [AssemblyFacade],
  standalone: false
})
export class AssemblyTakeoffDetailComponent implements OnInit, OnDestroy {
  @Input() takeoffForm: FormGroup;
  @Input() assemblyCategory: AssemblyCategory;
  isDestroyed$ = new Subject<void>();
  initialDescription: string;
  changedToEstimateAssembly = false;
  private estimateId: string = null;
  private catalog: string;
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

    this.estimateId = this.estimatesApi.selectedEstimateId();

    this.assemblyFacade.assemblyCatalog$
      .pipe(
        filter((catalog) => !!catalog),
        tap((catalog) => console.log('catalog changed', catalog)),
        takeUntil(this.isDestroyed$)
      )
      .subscribe((catalog: Catalog) => {
        if (
          (this.catalog === Catalog.Assemblies || this.catalog === Catalog.AssemblyLibrary)
          && catalog === Catalog.EstimateAssembly
        ) {
          this.changedToEstimateAssembly = true;
        }

        this.catalog = catalog;
        console.log("catalog changed to: " + catalog + " validating description");
        this.takeoffForm.controls.description.updateValueAndValidity();
      });

    // We're only interested in changing the core measure when the assembly has been changed
    // it should not change when the assembly is first loaded or when it is unloaded.
    // This may be better handled within an effect using a core action "changeMeasureType"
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

    this.assemblyFacade.isAllAbsoluteAssembly$
      .pipe(
        takeUntil(this.isDestroyed$)
      )
      .subscribe((isAllAbsoluteAssembly) => {
        this.takeoffForm.controls.allAbsolute.setValue(isAllAbsoluteAssembly, { emitEvent: true } );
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
        this.takeoffForm.controls.allAbsolute.setValue(false, { emitEvent: false } );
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

    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        distinctUntilChanged((previous, current) => previous.count == current.count), // Loose comparison to avoid triggering on both undefined and null
        takeUntil(this.isDestroyed$)
      )
      .subscribe((activeTakeoff) => {
        this.assemblyFacade.countChanged(activeTakeoff.count);
      });

    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff),
        distinctUntilChanged((previous, current) => previous.length == current.length), // Loose comparison to avoid triggering on both undefined and null
        takeUntil(this.isDestroyed$)
      )
      .subscribe((activeTakeoff) => {
        this.assemblyFacade.lengthChanged(activeTakeoff.length);
      });

    this.updateTakeoffOnFormEdit();
  }

  private setupTakeoffForm() {
    this.takeoffForm.addControl(
      'description',
      new FormControl('', [], [this.customAssemblyDescriptionUnique.bind(this)])
    );

    this.takeoffForm.addControl(
      'allAbsolute',
      new FormControl('', [], [this.allAbsoluteAssembly.bind(this)])
    );
  }

  private updateTakeoffOnFormEdit() {
    this.takeoffForm.controls.description.valueChanges.pipe(takeUntil(this.isDestroyed$)).subscribe((description) => {
      this.takeoffForm.controls.description.asyncValidator;
      this.coreTakeoffFacade.descriptionUpdated(description);
      this.coreTakeoffFacade.generateNewItemId();
    });
  }

  private customAssemblyDescriptionUnique(control: AbstractControl) {
    console.log("customAssemblyDescriptionUnique called with catalog: " + this.catalog);
    const description = control.value;

    if (this.changedToEstimateAssembly && this.initialDescription === description) {
      return of({ notUniqueDescription: true });
    }

    if (control.dirty || this.catalog === ContentCatalog.Custom || this.catalog === Catalog.EstimateAssembly) {
      console.log("validating description uniqueness: " + description);
      return this.assemblyTakeoffService
        .assemblyItemExists(this.estimateId, description, this.originalItemId)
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