import { Component, computed, inject, input, model } from '@angular/core';
import { AssemblyFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { HcuiTakeoffCoreFeatureModule } from '@hcworkspace/hcui/takeoff/core/feature';
import { NavigationApi } from '@hcworkspace/shared/application/navigation/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { TranslocoModule } from '@jsverse/transloco';
import { AngularSplitModule } from 'angular-split';
import { DxAccordionModule } from 'devextreme-angular';
import { AssemblyItemSearchComponent } from '../assembly-item-search/assembly-item-search.component';
import { AssemblyItemsGridComponent } from '../assembly-items-grid/assembly-items-grid.component';
import { AssemblyTakeoffDetailComponent } from '../assembly-takeoff-detail/assembly-takeoff-detail.component';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { distinctUntilChanged, filter, map } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-specialized-takeoff-panel',
  templateUrl: './specialized-takeoff-panel.component.html',
  styleUrls: ['./specialized-takeoff-panel.component.scss'],
  imports: [
    HcuiTakeoffCoreFeatureModule,
    AngularSplitModule,
    DxAccordionModule,
    AssemblyItemSearchComponent,
    AssemblyTakeoffDetailComponent,
    AssemblyItemsGridComponent,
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
  panelWidth = computed(() => `calc(100% - ${this.navigationApi.sidebarWidth()})`);
  readonly specializedAssemblyCategory = AssemblyCategory.Specialized;
  readonly accordionItems: { title: string }[] = [
    { title: '' }, // dynamic: set from active takeoff description
  ];
  readonly accordionSelectedItems = [this.accordionItems[0]];
  isAssemblyItemSearchVisible = false;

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
