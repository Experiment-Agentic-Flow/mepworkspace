import { CommonModule } from '@angular/common';
import { Component, computed, inject, model, Signal, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { SpecializedTakeoffStages } from '@hcworkspace/hcui/takeoff/assemblies/model';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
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
    TranslocoModule,
  ],
  standalone: true,
})
export class SpecializedTakeoffPanelComponent {
  readonly descriptionControlName = 'specializedAssemblyDescription';

  private navigationApi = inject(NavigationApi);
  private assemblyFacade = inject(AssemblyFacade);
  private estimatesApi = inject(EstimatesApi);
  private coreTakeoffFacade = inject(CoreTakeoffFacade);
  private translocoService = inject(TranslocoService);
  private baseAssemblyDescription = computed(() => this.coreTakeoffFacade.activeTakeoff().description || '');

  isResizing = signal(false);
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
  footerLaborValue = this.assemblyFacade.previewTotalLabor;
  footerMaterialValue = this.assemblyFacade.previewTotalPrice;
  selectedStageIndex = SpecializedTakeoffStages.BaseAssembly;
  selectedWbsAccordionIndex = 0;

  readonly takeoffStages: Signal<{ key: SpecializedTakeoffStages; title: string }[]> = computed(() => {
    const baseAssemblyDescription = this.baseAssemblyDescription();
    const accessoriesTitle = this.translocoService.translate(
      `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`
    );

    return [
      { key: SpecializedTakeoffStages.BaseAssembly, title: baseAssemblyDescription },
      { key: SpecializedTakeoffStages.Accessories, title: accessoriesTitle },
    ];
  });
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
    this.assemblyFacade.takeoffCommitted();
  }

  onSplitDragStart(): void {
    this.isResizing.set(true);
  }

  onSplitDragEnd(): void {
    // Keep overlay hidden (opacity:0 via CSS) until the user's next interaction.
    // On that interaction DevExtreme will reposition the overlay from the fresh
    // cell-focus event. setTimeout moves past DevExtreme's synchronous click
    // processing; rAF waits for any async positioning/paint DevExtreme schedules.
    document.addEventListener(
      'pointerdown',
      () => {
        setTimeout(() => {
          requestAnimationFrame(() => {
            this.isResizing.set(false);
          });
        });
      },
      { once: true }
    );
  }

  onAddBaseAssemblyClicked() {
    this.assemblyFacade.assemblyItemsAddedToPreview();
    this.selectedStageIndex = SpecializedTakeoffStages.Accessories;
    this.selectedWbsAccordionIndex = -1; // collapse WBS accordion after adding base assembly items to preview grid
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
}
