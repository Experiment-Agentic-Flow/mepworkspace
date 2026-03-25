import { Component, computed, DestroyRef, effect, inject, model } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { ItemDescriptionComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { TranslocoModule } from '@jsverse/transloco';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule } from 'devextreme-angular';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { ItemPreviewGridComponent } from '../item-preview-grid/item-preview-grid.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { WbsSelectComponent } from '@hcworkspace/hcui/wbs/feature';
import { distinctUntilChanged, filter, map } from 'rxjs';
import { takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';
import { featureScopeName } from '../../transloco.scope';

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
    AssemblyItemSearchComponent,
    AssemblyTakeoffDetailComponent,
    AssemblyItemsGridComponent,
    ItemDescriptionComponent,
    ItemPreviewGridComponent,
    WbsSelectComponent,
    TranslocoModule,
  ],
  standalone: true,
})
export class SpecializedTakeoffPanelComponent {
  private navigationApi = inject(NavigationApi);
  private assemblyFacade = inject(AssemblyFacade);
  private estimatesApi = inject(EstimatesApi);
  private coreTakeoffFacade = inject(CoreTakeoffFacade);

  visible = model<boolean>(true);
  currency = this.estimatesApi.currency;
  currencySymbol = computed(() => {
    const currency = this.currency();
    if(!currency) return;
    
    var symbol = Intl.NumberFormat('en', { style: 'currency', currency })
      .formatToParts()
      .find((part) => part.type === 'currency').value;
    return symbol;
  });
  panelWidth = computed(() => `calc(100% - ${this.navigationApi.sidebarWidth()})`);
  footerLaborValue = this.assemblyFacade.previewTotalLabor;
  footerMaterialValue = this.assemblyFacade.previewTotalPrice;
  isAssemblyItemSearchVisible = false;

  readonly specializedAssemblyDescriptionControlName = 'specializedAssemblyDescription';
  readonly specializedAssemblyCategory = AssemblyCategory.Specialized;
  readonly accessoriesTitle = `${featureScopeName}.takeoffPanel.accessoriesTitle`;
  readonly accordionItems: { title: string }[] = [
    { title: '' }, // dynamic: set from active takeoff description
    { title: this.accessoriesTitle },
  ];
  accordionSelectedItems = [this.accordionItems[0]];
  readonly wbsAccordionItems: { title: string }[] = [{ title: `${featureScopeName}.takeoffPanel.workBreakdownTitle` }];
  readonly wbsAccordionSelectedItems = [this.wbsAccordionItems[0]];

  readonly specializedAssemblyDescriptionControl = new FormControl(
    this.assemblyFacade.specializedAssemblyDescription() ?? '',
    [Validators.required]
  );

  constructor() {
    this.specializedAssemblyDescriptionControl.valueChanges
      .pipe(distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((description) => {
        this.assemblyFacade.specializedAssemblyDescriptionChanged(description);
      });

    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        map((takeoff) => takeoff.description),
        takeUntilDestroyed()
      )
      .subscribe((description) => {
        this.accordionItems[0].title = description;
      });
  }

  getSpecializedAssemblyDescriptionControl(form: FormGroup): FormControl {
    if (!form.get(this.specializedAssemblyDescriptionControlName)) {
      form.addControl(this.specializedAssemblyDescriptionControlName, this.specializedAssemblyDescriptionControl);
    }
    return this.specializedAssemblyDescriptionControl;
  }

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffCommitted();
  }

  onAddBaseAssemblyClicked() {
    this.assemblyFacade.assemblyItemsAddedToPreview();
    this.accordionSelectedItems = [this.accordionItems[1]]; // Expand Accessories
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }
}
