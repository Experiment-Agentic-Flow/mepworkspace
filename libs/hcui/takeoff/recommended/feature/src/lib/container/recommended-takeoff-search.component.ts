import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { TakeoffRecommendedFeatureStateServiceInterface } from '../application-services/state.service';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject, take, takeUntil } from 'rxjs';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { EstimateAssembliesTakeoffFacade } from '@hcworkspace/hcui/takeoff/estimate-assemblies/data-access';
import { CustomItemsTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';


@Component({
  selector: 'mep-recommended-takeoff',
  templateUrl: './recommended-takeoff-search.component.html',
  styleUrls: ['./recommended-takeoff-search.component.scss'],
  providers: [CustomItemsTakeoffSearchFacade],
})
export class RecommendedTakeoffSearchComponent implements OnInit, OnDestroy  {
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  destroyed$ = new Subject<void>();
  showLibraryTakeoffPanel = false;
  showAssemblyTakeoffPanel = false;
  showCustomTakeoffPanel = false;

  constructor(
    private coreTakeoffFacade: CoreTakeoffFacade,
    private stateService: TakeoffRecommendedFeatureStateServiceInterface,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private estimateAssemblyTakeoffFacade: EstimateAssembliesTakeoffFacade,
    private customItemsTakeoffSearchFacade: CustomItemsTakeoffSearchFacade,
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(takeUntil(this.destroyed$));

    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.destroyed$)).subscribe(() => {
      this.showLibraryTakeoffPanel = false;
      this.showAssemblyTakeoffPanel = false;
      this.showCustomTakeoffPanel = false;
    });
  }

  onTakeoffClicked(e) {
    const selectedItem = e.item;
    const itemId = selectedItem.itemId;
    const catalog = selectedItem.catalog;

    this.stateService.annotationGroups$.pipe(take(1)).subscribe((annotationGroups) => {
      const annotationGroup = annotationGroups.find((group) => group.id === selectedItem.annotationGroupId);

      this.resetShowTakeoffPanel();

      switch (catalog) {
        case Catalog.EstimateAssembly:
          this.showLibraryTakeoffPanel = false;
          this.showAssemblyTakeoffPanel = true;
          this.stateService.setCurrentAnnotationGroup(annotationGroup);
          this.estimateAssemblyTakeoffFacade.takeoffRecommendedEstimateAssembly(selectedItem, annotationGroup);
          break;
        case Catalog.Assemblies:
        case Catalog.AssemblyLibrary:
          this.showAssemblyTakeoffPanel = true;
          this.stateService.setCurrentAnnotationGroup(annotationGroup);
          this.assemblyTakeoffFacade.takeoffRecommendedAssembly(catalog, itemId, annotationGroup);
          break;
        case Catalog.Custom:
          this.showCustomTakeoffPanel = true;
          this.stateService.setCurrentAnnotationGroup(annotationGroup);
          this.customItemsTakeoffSearchFacade.takeoffRecommendedCustomItem(selectedItem, annotationGroup);
          break;
        case Catalog.TopazComponent:
          this.showAssemblyTakeoffPanel = false;
          this.showLibraryTakeoffPanel = true;
          this.stateService.setCurrentAnnotationGroup(annotationGroup);
          this.libraryTakeoffFacade.takeoffRecommendedLibraryContent(catalog, itemId, annotationGroup);
          break;
        default:
          break;
      }
    });
  }

  resetShowTakeoffPanel () {
    this.showLibraryTakeoffPanel = false;
    this.showAssemblyTakeoffPanel = false;
    this.showCustomTakeoffPanel = false;
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }
}
