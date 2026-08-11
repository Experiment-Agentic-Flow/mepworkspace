import { Component, inject, Input, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';
import { CoreTakeoffApi } from '@hcworkspace/hcui/takeoff/core/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff-search.component.html',
  styleUrls: ['./library-takeoff-search.component.scss'],
  providers: [LibraryTakeoffSearchFacade],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class LibraryTakeoffSearchComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;
  unsubscribe$ = new Subject<void>();
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  providerIdentifier = 'library';
  isTakeoffPanelVisible = false;
  private CoreTakeoffApi = inject(CoreTakeoffApi);
  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private libraryTakeoffSearchFacade: LibraryTakeoffSearchFacade
  ) {
    this.CoreTakeoffApi.takeoffFinished$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.isTakeoffPanelVisible = false;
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
