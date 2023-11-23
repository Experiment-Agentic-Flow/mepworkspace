import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { AssemblyTakeoffFacade } from '@hcworkspace/hcui/takeoff/assemblies/data-access';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { LibraryTakeoffFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TakeoffFavoritesFeatureStateServiceInterface } from '../application-services/state.service';
@Component({
  selector: 'mep-favorite-takeoff',
  templateUrl: './favorite-takeoff-search.component.html',
  styleUrls: ['./favorite-takeoff-search.component.scss'],
})
export class FavoriteTakeoffSearchComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;

  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  destroyed$ = new Subject<void>();
  showLibraryItemPanel = false;
  showAssemblyPanel = false;

  private isFavoritesNewUXEnabled: boolean;

  constructor(
    private coreTakeoffFacade: CoreTakeoffFacade,
    private libraryTakeoffFacade: LibraryTakeoffFacade,
    private assemblyTakeoffFacade: AssemblyTakeoffFacade,
    private stateService: TakeoffFavoritesFeatureStateServiceInterface,
    private translocoService: TranslocoService,
    private toastService: MepToastService
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(takeUntil(this.destroyed$));

    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntil(this.destroyed$)).subscribe(() => {
      this.showAssemblyPanel = false;
      this.showLibraryItemPanel = false;
    });

    this.stateService.isFavoritesNewUXEnabled$
      .pipe(takeUntil(this.destroyed$))
      .subscribe((isFavoritesNewUXEnabled) => (this.isFavoritesNewUXEnabled = isFavoritesNewUXEnabled));
  }

  ngOnDestroy() {
    this.destroyed$.next();
  }

  onTakeoffClicked(e) {
    const selectedItem = e.item;
    const itemId = this.isFavoritesNewUXEnabled ? selectedItem.sourceIdentifier : selectedItem.sourceId;
    const catalog = selectedItem.source;

    switch (catalog) {
      case Catalog.Assemblies:
      case Catalog.AssemblyLibrary:
        this.showLibraryItemPanel = false;
        this.showAssemblyPanel = true;
        this.assemblyTakeoffFacade.takeoffAssembly(catalog, itemId);
        break;
      case Catalog.Luckins:
        this.toastService.error(this.translocoService.translate('favoriteTakeoffFeature.addItem.luckinsError'));
        break;
      default:
        this.showAssemblyPanel = false;
        this.showLibraryItemPanel = true;
        this.libraryTakeoffFacade.takeoffLibraryContent(catalog, itemId);
    }
  }
}
