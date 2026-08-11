import { CommonModule } from '@angular/common';
import { Component, computed, inject, model, signal, Signal, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import {
  SpecializedTakeoffStages,
  PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS,
} from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule } from 'devextreme-angular';
import { distinctUntilChanged, filter } from 'rxjs';
import { featureScopeName } from '../../transloco.scope';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { BaseAssemblyComponent } from '../specialized-takeoff-stages/base-assembly/base-assembly.component';
import { StageItemsComponent } from '../specialized-takeoff-stages/stage-items/stage-items.component';

@Component({
  selector: 'mep-specialized-takeoff-panel',
  templateUrl: './specialized-takeoff-panel.component.html',
  styleUrls: ['./specialized-takeoff-panel.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    CommonModule,
    HcuiTakeoffCoreFeatureModule,
    ReactiveFormsModule,
    AngularSplitModule,
    DxAccordionModule,
    BaseAssemblyComponent,
    StageItemsComponent,
    ItemDescriptionComponent,
    ItemPreviewGridComponent,
    WbsSelectComponent,
    SharedUserInterfaceMepSpinnerModule,
    TranslocoModule,
  ],
})
export class SpecializedTakeoffPanelComponent {
  readonly descriptionControlName = 'specializedAssemblyDescription';
  readonly isParallelRunsWarningOpen = signal(false);

  private readonly navigationApi = inject(NavigationApi);
  private readonly assemblyFacade = inject(AssemblyFacade);
  private readonly estimatesApi = inject(EstimatesApi);
  private readonly coreTakeoffApi = inject(CoreTakeoffApi);
  private readonly translocoService = inject(TranslocoService);
  private readonly mepDialogService = inject(MepDialogService);
  private baseAssemblyDescription = computed(() => this.coreTakeoffApi.activeTakeoff().description || '');
  private baseAssemblyAdded = signal(false);
  private readonly stageToCategory: Record<SpecializedTakeoffStages, AssemblyCategory> = {
    [SpecializedTakeoffStages.BaseAssembly]: AssemblyCategory.SpecializedBase,
    [SpecializedTakeoffStages.Accessories]: AssemblyCategory.SpecializedAccessories,
    [SpecializedTakeoffStages.Wiring]: AssemblyCategory.SpecializedWiring,
  };

  private readonly commitAborted = signal(false);
  readonly abortCommit = () => this.commitAborted();
  featureScope = featureScopeName;
  visible = model<boolean>(true);
  currencySymbol = computed(() => {
    const currency = this.estimatesApi.currency();
    if (!currency) return;

    var symbol = Intl.NumberFormat('en', { style: 'currency', currency })
      .formatToParts()
      .find((part) => part.type === 'currency')?.value;

    return symbol;
  });
  panelWidth = computed(() => `calc(100% - ${this.navigationApi.sidebarWidth()})`);
  stageItemLoading = this.assemblyFacade.stageItemLoading;
  footerLaborValue = this.assemblyFacade.previewTotalLabor;
  footerMaterialValue = this.assemblyFacade.previewTotalPrice;
  selectedStageIndex = SpecializedTakeoffStages.BaseAssembly;
  selectedWbsAccordionIndex = 0;

  readonly takeoffStages: Signal<{ key: SpecializedTakeoffStages; title: string; disabled: boolean }[]> = computed(
    () => {
      const baseAssemblyDescription = this.baseAssemblyDescription();
      const accessoriesTitle = this.translocoService.translate(
        `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`
      );
      const wiringTitle = this.translocoService.translate(`${featureScopeName}.specializedTakeoffPanel.wiringTitle`);

      return [
        { key: SpecializedTakeoffStages.BaseAssembly, title: baseAssemblyDescription, disabled: false },
        { key: SpecializedTakeoffStages.Accessories, title: accessoriesTitle, disabled: !this.baseAssemblyAdded() },
        { key: SpecializedTakeoffStages.Wiring, title: wiringTitle, disabled: !this.baseAssemblyAdded() },
      ];
    }
  );
  readonly SpecializedTakeoffStages = SpecializedTakeoffStages;
  readonly wbsAccordionItems: { title: string }[] = [
    { title: this.translocoService.translate(`${featureScopeName}.specializedTakeoffPanel.workBreakdownTitle`) },
  ];
  readonly assemblyDescriptionControl = new FormControl('', [Validators.required]);

  constructor() {
    this.syncDescriptionToFormControl();
    this.handleAssemblyDescriptionValueChanges();
  }

  getAssemblyDescriptionControl(form: FormGroup): FormControl {
    if (!form.get(this.descriptionControlName)) {
      form.addControl(this.descriptionControlName, this.assemblyDescriptionControl);
    }
    return this.assemblyDescriptionControl;
  }

  onTakeoffCommitted() {
    if (this.hasRunsToFillExceedingParallelRuns()) {
      this.commitAborted.set(true);
      this.openParallelRunsExceededDialog();
      return;
    }
    this.assemblyFacade.takeoffCommitted();
  }

  onAddBaseAssemblyClicked() {
    this.assemblyFacade.stageItemAddedToPreview();
    this.selectedStageIndex = SpecializedTakeoffStages.Accessories;
    this.selectedWbsAccordionIndex = -1; // collapse WBS accordion after adding base assembly items to preview grid
    this.baseAssemblyAdded.set(true);
  }

  onStageChanged(stageIndex: SpecializedTakeoffStages) {
    const category = this.stageToCategory[stageIndex];
    if (category) {
      this.assemblyFacade.assemblyCategoryChanged(category);
      setTimeout(() => this.assemblyFacade.specializedStageItemDeselected());
    }
  }

  getStepBadgeColor(stageKey: SpecializedTakeoffStages): string {
    return PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS[this.stageToCategory[stageKey]] ?? 'transparent';
  }

  private syncDescriptionToFormControl() {
    toObservable(this.assemblyFacade.specializedAssemblyDescription)
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((description) => {
        this.assemblyDescriptionControl.setValue(description, { emitEvent: false });
      });
  }

  private handleAssemblyDescriptionValueChanges() {
    this.assemblyDescriptionControl.valueChanges
      .pipe(
        distinctUntilChanged(),
        filter((d): d is string => !!d),
        takeUntilDestroyed()
      )
      .subscribe((description) => {
        this.assemblyFacade.specializedAssemblyDescriptionChanged(description);
      });
  }

  private hasRunsToFillExceedingParallelRuns(): boolean {
    const previewItems = this.assemblyFacade.previewAssemblyItems() ?? [];
    const baseParallelRuns = previewItems.find(
      (item) => item.assemblyCategory === AssemblyCategory.SpecializedBase
    )?.parallelRuns;

    return previewItems.some((item) => item.runsToFill > baseParallelRuns);
  }

  private openParallelRunsExceededDialog(): void {
    if (this.isParallelRunsWarningOpen()) {
      return;
    }

    this.isParallelRunsWarningOpen.set(true);

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${featureScopeName}.specializedTakeoffPanel.parallelRunsExceeded.title`),
      message: this.translocoService.translate(
        `${featureScopeName}.specializedTakeoffPanel.parallelRunsExceeded.message`
      ),
      outlineButtonText: this.translocoService.translate(
        `${featureScopeName}.specializedTakeoffPanel.parallelRunsExceeded.close`
      ),
      useInnerHTML: true,
      dialogWidth: '400px',
    });

    this.mepDialogService.customDialog(dialogOptions).afterClosed$.subscribe(() => {
      this.isParallelRunsWarningOpen.set(false);
      this.commitAborted.set(false);
    });
  }
}
