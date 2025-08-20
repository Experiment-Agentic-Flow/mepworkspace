import { Component, effect, inject, Input, OnDestroy, OnInit } from '@angular/core';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { CoreTakeoffFacade } from '@hcworkspace/hcui/takeoff/core/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff-search.component.html',
  styleUrls: ['./library-takeoff-search.component.scss'],
  providers: [LibraryTakeoffSearchFacade],
  standalone: false,
})
export class LibraryTakeoffSearchComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;
  unsubscribe$ = new Subject<void>();
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  providerIdentifier = 'library';
  isTakeoffPanelVisible = false;
  enablePaginationMargin = false;
  private coreTakeoffFacade = inject(CoreTakeoffFacade);
  private graphicalTakeoffApi = inject(SharedGraphicalTakeoffApi);
  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private libraryTakeoffSearchFacade: LibraryTakeoffSearchFacade
  ) {
    this.coreTakeoffFacade.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
    });

    effect(() => {
      this.enablePaginationMargin = !this.graphicalTakeoffApi.isInitializedCanvasManager();
    });

  }

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$));
  }

  onTakeoffClicked(e: { providerKey: string; item: any }) {
    this.libraryTakeoffSearchFacade.contentSelected(e.providerKey, e.item.id);
    this.isTakeoffPanelVisible = true;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
