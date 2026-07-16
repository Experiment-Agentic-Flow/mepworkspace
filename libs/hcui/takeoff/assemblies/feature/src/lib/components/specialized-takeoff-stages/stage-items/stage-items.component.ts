import { Component, computed, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { AbstractControl, AbstractControlOptions, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SpecializedStageItem, SpecializedTakeoffStages } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { TranslocoModule } from '@jsverse/transloco';
import { DxNumberBoxModule, DxTreeListModule } from 'devextreme-angular';
import { distinctUntilChanged, filter, map, skip, startWith } from 'rxjs';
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
  readonly specializedTakeoffStages = SpecializedTakeoffStages;
  stageType = input.required<SpecializedTakeoffStages>();

  private assemblyFacade = inject(AssemblyFacade);

  readonly measureForm = new FormGroup(
    {
      count: new FormControl<number>(undefined),
      length: new FormControl<number>(undefined),
    },
    { validators: [this.measureGroupValidator.bind(this)] } as AbstractControlOptions
  );
  readonly numberOfRunsControl = new FormControl<number>(this.assemblyFacade.selectedStageHeader()?.numberOfRuns);
  readonly lengthMultiplierControl = new FormControl<number>(
    this.assemblyFacade.selectedStageHeader()?.lengthMultiplier
  );
  readonly lengthAdditionControl = new FormControl<number>(this.assemblyFacade.selectedStageHeader()?.lengthAddition);
  readonly isWiringStage = computed(() => this.stageType() === SpecializedTakeoffStages.Wiring);
  readonly isAccessoriesStage = computed(() => this.stageType() === SpecializedTakeoffStages.Accessories);
  readonly isCountDisabled = computed(() => this.assemblyFacade.assemblyType() === AssemblyType.Length);
  readonly isLengthDisabled = computed(() => this.assemblyFacade.assemblyType() === AssemblyType.Count);
  readonly selectedStageHeader = this.assemblyFacade.selectedStageHeader;
  readonly selectedStageItem = this.assemblyFacade.selectedStageItem;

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
    this.resetOnAssemblyCategoryChange();
    this.syncFormControlDisabledState();
    this.resetOnStageItemChange();
    this.trackFormValidity();
  }

  onItemSelected(e: { selectedRowsData: SpecializedStageItem[] }) {
    const item = e.selectedRowsData?.[0];
    if (item) {
      this.assemblyFacade.specializedStageItemSelected(item);
    }
  }

  onAddClicked() {
    this.assemblyFacade.stageItemAddedToPreview();
  }

  onBackClicked() {
    if (this.selectedStageHeader()) {
      this.measureForm.reset();
    }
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
    this.assemblyFacade.countChanged(undefined);
  }

  onLengthCleared() {
    this.measureForm.controls.length.reset();
    this.assemblyFacade.lengthChanged(undefined);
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

        this.measureForm.updateValueAndValidity({ emitEvent: true });
      });

    toObservable(this.isLengthDisabled)
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((disabled) => {
        if (disabled) {
          this.measureForm.controls.length.reset(undefined, { emitEvent: false });
          this.measureForm.controls.length.disable({ emitEvent: false });
          this.lengthMultiplierControl.reset(undefined, { emitEvent: false });
          this.lengthMultiplierControl.disable({ emitEvent: false });
          this.lengthAdditionControl.reset(undefined, { emitEvent: false });
          this.lengthAdditionControl.disable({ emitEvent: false });
        } else {
          if (this.isWiringStage()) {
            this.measureForm.controls.length.setValue(this.selectedStageHeader()?.length ?? 0, { emitEvent: false });
          }
          this.measureForm.controls.length.enable({ emitEvent: false });
          this.lengthMultiplierControl.setValue(this.selectedStageHeader()?.lengthMultiplier, { emitEvent: false });
          this.lengthMultiplierControl.enable({ emitEvent: true });
          this.lengthAdditionControl.setValue(this.selectedStageHeader()?.lengthAddition, { emitEvent: false });
          this.lengthAdditionControl.enable({ emitEvent: true });
        }

        this.measureForm.updateValueAndValidity({ emitEvent: true });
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
      .subscribe((count) => this.assemblyFacade.countChanged(count));

    this.measureForm.controls.length.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((length) => this.assemblyFacade.lengthChanged(length));

    this.numberOfRunsControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((numberOfRuns) => this.assemblyFacade.numberOfRunsChanged(numberOfRuns));

    this.lengthMultiplierControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((lengthMultiplier) => this.assemblyFacade.lengthMultiplierChanged(lengthMultiplier));

    this.lengthAdditionControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((lengthAddition) => this.assemblyFacade.lengthAdditionChanged(lengthAddition));
  }

  private resetOnAssemblyCategoryChange() {
    toObservable(this.assemblyFacade.assemblyCategory)
      .pipe(skip(1), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe(() => {
        this.assemblyFacade.specializedStageItemDeselected();
      });
  }

  private resetOnStageItemChange() {
    toObservable(this.assemblyFacade.selectedStageHeader)
      .pipe(
        skip(1),
        distinctUntilChanged((a, b) => a?.headerKey === b?.headerKey),
        filter((header) => !!header),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.measureForm.reset(undefined, { emitEvent: false });

        if (this.isWiringStage() && !this.isLengthDisabled()) {
          this.measureForm.controls.length.setValue(this.selectedStageHeader()?.length, { emitEvent: false });
          this.lengthMultiplierControl.setValue(this.selectedStageHeader()?.lengthMultiplier, { emitEvent: false });
          this.lengthAdditionControl.setValue(this.selectedStageHeader()?.lengthAddition, {
            emitEvent: false,
          });
        }

        this.numberOfRunsControl.setValue(this.selectedStageHeader()?.numberOfRuns, {
          emitEvent: false,
        });

        this.measureForm.updateValueAndValidity({ emitEvent: true });
      });
  }

  private measureGroupValidator(form: FormGroup) {
    const countInvalid = this.isControlInvalid(form.controls.count);
    const lengthInvalid = this.isControlInvalid(form.controls.length);
    return countInvalid || lengthInvalid ? { hasError: true } : null;
  }

  private isControlInvalid(control: AbstractControl): boolean {
    if (!control.enabled) return false;
    const value = control.value;
    return value === null || value === undefined || value <= 0;
  }
}
