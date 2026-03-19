import { Component, computed, DestroyRef, inject, model } from '@angular/core';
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
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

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
  private destroyRef = inject(DestroyRef);
  private initializedForms = new WeakSet<FormGroup>();

  visible = model<boolean>(true);
  currency = this.estimatesApi.currency;
  currencySymbol = computed(() => {
    const currencyCode = this.currency();
    const formatter = new Intl.NumberFormat('en', {
      style: 'currency',
      currency: currencyCode,
    });
    const parts = formatter.formatToParts(0);
    return parts.find((part) => part.type === 'currency')?.value || currencyCode;
  });
  panelWidth = computed(() => `calc(100% - ${this.navigationApi.sidebarWidth()})`);
  footerLaborValue: number = 0;
  footerMaterialValue: number = 0;
  isAssemblyItemSearchVisible = false;

  readonly specializedAssemblyDescriptionControlName = 'specializedAssemblyDescription';
  readonly specializedAssemblyCategory = AssemblyCategory.Specialized;
  readonly accordionItems: { title: string }[] = [
    { title: '' }, // dynamic: set from active takeoff description
  ];
  readonly accordionSelectedItems = [this.accordionItems[0]];
  readonly wbsAccordionItems: { title: string }[] = [{ title: 'Work Breakdowns' }];
  readonly wbsAccordionSelectedItems = [this.wbsAccordionItems[0]];

  constructor() {
    this.coreTakeoffFacade.activeTakeoff$
      .pipe(
        filter((takeoff) => !!takeoff?.description),
        distinctUntilChanged((prev, curr) => prev.id === curr.id),
        map((takeoff) => takeoff.description),
        takeUntilDestroyed()
      )
      .subscribe((description) => {
        this.accordionItems[0].title = description;
      });
  }

  getSpecializedAssemblyDescriptionControl(form: FormGroup): FormControl {
    const controlName = this.specializedAssemblyDescriptionControlName;
    let control = form.get(controlName) as FormControl | null;

    if (!control) {
      control = new FormControl('', [Validators.required, Validators.minLength(1)]);
      form.addControl(controlName, control);
    }

    const storedDescription = this.assemblyFacade.specializedAssemblyDescription();
    if (storedDescription && !control.value) {
      control.setValue(storedDescription, { emitEvent: false });
    }

    if (!this.initializedForms.has(form)) {
      this.initializedForms.add(form);

      control.valueChanges
        .pipe(distinctUntilChanged(), takeUntilDestroyed(this.destroyRef))
        .subscribe((description) => {
          this.assemblyFacade.specializedAssemblyDescriptionChanged(description);
        });
    }

    return control;
  }

  onTakeoffCommitted() {
    this.assemblyFacade.takeoffCommitted();
  }

  onAddAssemblyItemClicked() {
    this.isAssemblyItemSearchVisible = true;
  }

  onAssemblyItemSearchClosed() {
    this.isAssemblyItemSearchVisible = false;
  }
}
