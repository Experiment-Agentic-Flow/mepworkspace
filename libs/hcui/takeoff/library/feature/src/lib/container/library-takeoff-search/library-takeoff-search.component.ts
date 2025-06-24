import { Component, Input, OnDestroy, OnInit } from '@angular/core';
import { LibraryTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/library/data-access';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { Observable, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { HcuiTakeoffLibraryFeatureStateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-library-takeoff',
  templateUrl: './library-takeoff-search.component.html',
  styleUrls: ['./library-takeoff-search.component.scss'],
  providers: [LibraryTakeoffSearchFacade],
  standalone: false
})
export class LibraryTakeoffSearchComponent implements OnInit, OnDestroy {
  @Input() isAutoFittingsEnabled = false;
  unsubscribe$ = new Subject<void>();
  providerConfigs$: Observable<ContentSearchProviderConfig[]>;
  providerIdentifier = 'library';

  constructor(
    private stateService: HcuiTakeoffLibraryFeatureStateService,
    private libraryTakeoffSearchFacade: LibraryTakeoffSearchFacade
  ) {}

  ngOnInit() {
    this.providerConfigs$ = this.stateService.searchProviderConfigs$.pipe(takeUntil(this.unsubscribe$));
  }

  onTakeoffClicked(e: { providerKey: string; item: any }) {
    this.libraryTakeoffSearchFacade.contentSelected(e.providerKey, e.item.id);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
