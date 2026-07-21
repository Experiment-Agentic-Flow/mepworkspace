import { Component, computed, inject, input } from '@angular/core';
import { AssemblyEditorShellComponent } from '../../assembly-editor-shell/assembly-editor-shell.component';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { DxNumberBoxModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, filter, map } from 'rxjs';

@Component({
  selector: 'mep-base-assembly',
  imports: [
    ReactiveFormsModule,
    HcuiTakeoffCoreFeatureModule,
    AssemblyEditorShellComponent,
    DxNumberBoxModule,
    TranslocoModule,
  ],
  templateUrl: './base-assembly.component.html',
  styleUrl: './base-assembly.component.scss',
})
export class BaseAssemblyComponent {
  assemblyFacade = inject(AssemblyFacade);
  takeoffForm = input<FormGroup>();
  readonly specializedAssemblyCategory = AssemblyCategory.SpecializedBase;
  readonly isLengthDisabled = computed(() => this.assemblyFacade.assemblyType() === AssemblyType.Count);
  readonly isCountDisabled = computed(() => this.assemblyFacade.assemblyType() == AssemblyType.Length);
  readonly parallelRunsControl = new FormControl<number>(1);

  constructor() {
    this.handleParallelRunsInputChanges();
    this.syncNumberOfRunsToFormControl();
    this.syncFormControlDisabledState();
  }

  ngOnInit() {
    this.takeoffForm().addControl('parallelRuns', this.parallelRunsControl);
  }

  ngOnDestroy() {
    this.takeoffForm().removeControl('parallelRuns');
  }

  private handleParallelRunsInputChanges() {
    this.parallelRunsControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((parallelRuns) => {
        this.assemblyFacade.numberOfRunsChanged(parallelRuns);
      });
  }

  private syncNumberOfRunsToFormControl() {
    toObservable(this.assemblyFacade.selectedStageHeader)
      .pipe(
        distinctUntilChanged((a, b) => a?.headerKey === b?.headerKey),
        filter((header) => !!header),
        map((header) => header.numberOfRuns),
        filter((numberOfRuns) => numberOfRuns >= 1 && numberOfRuns !== this.parallelRunsControl.value),
        takeUntilDestroyed()
      )
      .subscribe((numberOfRuns) => {
        this.parallelRunsControl.setValue(numberOfRuns, { emitEvent: false });
      });
  }

  onLengthChange(length: number) {
    if (!this.assemblyFacade.isBaseAssemblyCreated()) {
      this.assemblyFacade.lengthChanged(length);
    }
  }

  onCountChange(count: number) {
    if (!this.assemblyFacade.isBaseAssemblyCreated()) {
      this.assemblyFacade.countChanged(count);
    }
  }

  private syncFormControlDisabledState() {
    toObservable(this.assemblyFacade.assemblyType)
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((assemblyType) => {
        const countDisabled = assemblyType === AssemblyType.Length;
        const lengthDisabled = assemblyType === AssemblyType.Count;
        const measureForm = this.takeoffForm().controls.takeoffMeasure as FormGroup;
        if (!measureForm) {
          return;
        }
        if (countDisabled) {
          measureForm.controls.count.reset(undefined, { emitEvent: false });
          measureForm.controls.count.disable({ emitEvent: false });
        } else {
          measureForm.controls.count.enable({ emitEvent: false });
        }

        if (lengthDisabled) {
          measureForm.controls.length.reset(undefined, { emitEvent: false });
          measureForm.controls.length.disable({ emitEvent: false });
        } else {
          measureForm.controls.length.enable({ emitEvent: false });
        }

        measureForm.updateValueAndValidity({ emitEvent: true });
      });
  }
}
