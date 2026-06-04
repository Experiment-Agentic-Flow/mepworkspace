import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { AbstractControl, AbstractControlOptions, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SpecializedStageItem, SpecializedTakeoffStages } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoModule } from '@jsverse/transloco';
import { DxNumberBoxModule, DxTreeListModule } from 'devextreme-angular';
import { combineLatest, distinctUntilChanged, filter, map, skip, startWith } from 'rxjs';
import { AssemblyEditorShellComponent } from '../../assembly-editor-shell/assembly-editor-shell.component';
import { AssemblyItemSearchComponent } from '../../assembly-item-search/assembly-item-search.component';

@Component({
  selector: 'mep-specialized-stage-items',
  imports: [
    ReactiveFormsModule,
    DxTreeListModule,
    DxNumberBoxModule,
    TranslocoModule,
    SharedLegacyUiModule,
    AssemblyEditorShellComponent,
    AssemblyItemSearchComponent,
  ],
  templateUrl: './stage-items.component.html',
  styleUrl: './stage-items.component.scss',
  standalone: true,
})
export class StageItemsComponent {
  stageType = input.required<SpecializedTakeoffStages>();

  private assemblyFacade = inject(AssemblyFacade);

  readonly measureForm = new FormGroup(
    {
      count: new FormControl<number>(undefined, [this.countValidator.bind(this)]),
      length: new FormControl<number>(undefined, [this.lengthValidator.bind(this)]),
    },
    { validators: [this.countLengthValidator.bind(this)] } as AbstractControlOptions
  );
  readonly numberOfRunsControl = new FormControl<number>(this.assemblyFacade.assemblyParallelRuns());

  readonly isCountDisabled = computed(() => this.assemblyFacade.assemblyType() === AssemblyType.Length);
  readonly isLengthDisabled = computed(() => this.assemblyFacade.assemblyType() === AssemblyType.Count);
  readonly selectedStageHeader = this.assemblyFacade.selectedStageHeader;
  readonly defaultRunsToFill = this.assemblyFacade.assemblyParallelRuns;

  readonly assemblyCategory = computed<AssemblyCategory>(() => {
    switch (this.stageType()) {
      case SpecializedTakeoffStages.Accessories:
        return AssemblyCategory.SpecializedAccessories;
      case SpecializedTakeoffStages.Wiring:
        return AssemblyCategory.SpecializedWiring;
    }
  });

  readonly stageTitleKey = computed(() => {
    switch (this.stageType()) {
      case SpecializedTakeoffStages.Accessories:
        return 'accessoriesTitle';
      case SpecializedTakeoffStages.Wiring:
        return 'wiringTitle';
    }
  });

  readonly isAddDisabled = signal(true);
  readonly isLibrarySearchVisible = signal(false);

  readonly stageItems = computed(() => {
    switch (this.stageType()) {
      case SpecializedTakeoffStages.Accessories:
        return this.assemblyFacade.specializedAccessoriesItems();
      case SpecializedTakeoffStages.Wiring:
        return this.assemblyFacade.specializedWiringItems();
    }
  });

  // Values should be displayed as empty when the quantity fields are disabled and the value is 0
  disabledFormatter = {
    formatter: (value) => (value || '').toString(),
  };

  constructor() {
    this.handleFormValueChanges();
    this.handleStateValueChanges();
    this.resetOnStageItemChange();
    this.syncFormControlDisabledState();
    this.trackFormValidity();
  }

  onItemSelected(e: { selectedRowsData: SpecializedStageItem[] }) {
    const item = e.selectedRowsData?.[0];
    if (item) {
      this.assemblyFacade.specializedStageItemSelected(item);
    }
  }

  onAddClicked() {
    this.assemblyFacade.stageItemAddedToPreview(this.selectedStageHeader().headerKey);
  }

  onBackClicked() {
    this.measureForm.reset();
    this.assemblyFacade.specializedStageItemDeselected();
  }

  onAddFromLibraryClicked() {
    this.isLibrarySearchVisible.set(true);
  }

  onLibrarySearchClosed() {
    this.isLibrarySearchVisible.set(false);
  }

  onCountCleared() {
    this.measureForm.controls.count.reset();
    this.assemblyFacade.stageCountChanged(undefined);
  }

  onLengthCleared() {
    this.measureForm.controls.length.reset();
    this.assemblyFacade.stageLengthChanged(undefined);
  }

  private syncFormControlDisabledState() {
    toObservable(this.isCountDisabled)
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((disabled) => {
        if (disabled) {
          this.measureForm.controls.count.reset(undefined, { emitEvent: false });
          this.measureForm.controls.count.disable({ emitEvent: false });
        } else {
          this.measureForm.controls.count.enable({ emitEvent: false });
        }
      });

    toObservable(this.isLengthDisabled)
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((disabled) => {
        if (disabled) {
          this.measureForm.controls.length.reset(undefined, { emitEvent: false });
          this.measureForm.controls.length.disable({ emitEvent: false });
        } else {
          this.measureForm.controls.length.enable({ emitEvent: false });
        }
      });
  }

  private trackFormValidity() {
    this.measureForm.statusChanges
      .pipe(
        startWith(this.measureForm.status),
        map((status) => status !== 'VALID'),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((disabled) => this.isAddDisabled.set(disabled));
  }

  private handleFormValueChanges() {
    this.measureForm.controls.count.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((count) => this.assemblyFacade.stageCountChanged(count));

    this.measureForm.controls.length.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((length) => this.assemblyFacade.stageLengthChanged(length));

    this.numberOfRunsControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((runsToFill) => this.assemblyFacade.stageRunsToFillChanged(runsToFill));
  }

  private handleStateValueChanges() {
    combineLatest([this.assemblyFacade.assemblyCount$, toObservable(this.assemblyFacade.selectedStageHeaderKey)])
      .pipe(
        filter(([_, key]) => !!key),
        map(([count]) => count),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((count) => this.measureForm.controls.count.setValue(count, { emitEvent: false }));

    combineLatest([this.assemblyFacade.assemblyLength$, toObservable(this.assemblyFacade.selectedStageHeaderKey)])
      .pipe(
        filter(([_, key]) => !!key),
        map(([length]) => length),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((length) => this.measureForm.controls.length.setValue(length, { emitEvent: false }));
    combineLatest([this.assemblyFacade.assemblyCount$, toObservable(this.assemblyFacade.selectedStageHeaderKey)])
      .pipe(
        filter(([_, key]) => !!key),
        map(([count]) => count),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((count) => this.measureForm.controls.count.setValue(count, { emitEvent: false }));

    combineLatest([this.assemblyFacade.assemblyLength$, toObservable(this.assemblyFacade.selectedStageHeaderKey)])
      .pipe(
        filter(([_, key]) => !!key),
        map(([length]) => length),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((length) => this.measureForm.controls.length.setValue(length, { emitEvent: false }));
    this.assemblyFacade.assemblyLength$.pipe(distinctUntilChanged(), takeUntilDestroyed()).subscribe((length) => {
      this.measureForm.controls.length.setValue(length, { emitEvent: false });
    });

    toObservable(this.assemblyFacade.selectedStageHeader)
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((header) => {
        const persistedRuns = header?.runsToFill ?? this.defaultRunsToFill();
        this.numberOfRunsControl.setValue(persistedRuns, { emitEvent: false });
      });
  }

  private resetOnStageItemChange() {
    toObservable(this.assemblyFacade.selectedStageHeaderKey)
      .pipe(
        skip(1),
        filter((header) => !!header),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.measureForm.reset(undefined, { emitEvent: false });
        const persistedRuns = this.assemblyFacade.selectedStageHeader()?.runsToFill ?? this.defaultRunsToFill();
        this.numberOfRunsControl.setValue(persistedRuns, { emitEvent: false });
      });
  }

  private countLengthValidator(form: FormGroup) {
    if (this.countValidator(form.controls.count) || this.lengthValidator(form.controls.length)) {
      return { invalid: true };
    }
    return null;
  }

  private countValidator(control: AbstractControl) {
    return control.enabled && this.isQuantityInvalid(control.value) ? { required: true } : null;
  }

  private lengthValidator(control: AbstractControl) {
    return control.enabled && this.isQuantityInvalid(control.value) ? { required: true } : null;
  }

  private isQuantityInvalid(quantity: number | null | undefined) {
    return quantity === null || quantity === undefined || quantity <= 0;
  }
}
