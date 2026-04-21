import { Component, computed, inject, input } from '@angular/core';
import { AssemblyEditorShellComponent } from '../../assembly-editor-shell/assembly-editor-shell.component';
import { AssemblyCategory, AssemblyType } from '@hcworkspace/data-models/estimate-models';
import { FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { DxNumberBoxModule } from 'devextreme-angular';
import { TranslocoModule } from '@jsverse/transloco';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, filter, tap } from 'rxjs';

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
  readonly specializedAssemblyCategory = AssemblyCategory.Specialized;
  readonly isLengthDisabled = computed(() => this.assemblyFacade.assemblyType() === AssemblyType.Count);
  readonly isCountDisabled = computed(() => this.assemblyFacade.assemblyType() == AssemblyType.Length);
  readonly parallelRunsControl = new FormControl<number>(1);

  constructor() {
    this.handleParallelRunsInputChanges();
    this.syncParallelRunsToFormControl();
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
        this.assemblyFacade.parallelRunsChanged(parallelRuns);
      });
  }

  private syncParallelRunsToFormControl() {
    toObservable(this.assemblyFacade.assemblyParallelRuns)
      .pipe(
        filter((parallelRuns) => parallelRuns >= 1 && parallelRuns != this.parallelRunsControl.value),
        distinctUntilChanged(),
        takeUntilDestroyed()
      )
      .subscribe((parallelRuns) => {
        this.parallelRunsControl.setValue(parallelRuns, { emitEvent: false });
      });
  }

  onLengthChange(length: number) {
    this.assemblyFacade.lengthChanged(length);
  }

  onCountChange(count: number) {
    this.assemblyFacade.countChanged(count);
  }
}
