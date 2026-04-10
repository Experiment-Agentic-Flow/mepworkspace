import { Component, computed, inject, model, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule } from 'devextreme-angular';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { distinctUntilChanged, filter, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { featureScopeName } from '../../transloco.scope';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { BaseAssemblyComponent } from '../specialized-takeoff-stages/base-assembly/base-assembly.component';

export enum TakeoffStage {
  BaseAssembly = 0,
  Accessories = 1,
}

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

  feactureScope = featureScopeName;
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
  selectedStageIndex = TakeoffStage.BaseAssembly;
  selectedWbsAccordianIndex = 0;

  readonly takeoffStages: Signal<{ key: TakeoffStage; title: string }[]> = computed(() => {
    const baseAssemblyDescription = this.baseAssemblyDescription();
    const accessoriesTitle = this.translocoService.translate(
      `${featureScopeName}.specializedTakeoffPanel.accessoriesTitle`
    );

    return [
      { key: TakeoffStage.BaseAssembly, title: baseAssemblyDescription },
      { key: TakeoffStage.Accessories, title: accessoriesTitle },
    ];
  });
  readonly TakeoffStage = TakeoffStage;
  readonly wbsAccordionItems: { title: string }[] = [
    { title: this.translocoService.translate(`${featureScopeName}.specializedTakeoffPanel.workBreakdownTitle`) },
  ];
  readonly assemblyDescriptionControl = new FormControl(this.assemblyFacade.specializedAssemblyDescription() ?? '', [
    Validators.required,
  ]);

  constructor() {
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

  onAddBaseAssemblyClicked() {
    this.assemblyFacade.assemblyItemsAddedToPreview();
    this.selectedStageIndex = TakeoffStage.Accessories;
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
