import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { SelectionGroupingModel } from '@hcworkspace/shared/ui';
import { NotificationService } from '../../services/notification.service';
import { combineLatest, Observable } from 'rxjs';
import { GroupingService } from '../../services/grouping.service';
import { map, tap } from 'rxjs/operators';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
import * as $ from 'jquery';
@Component({
  selector: 'mep-summary-toolbar',
  templateUrl: './summary-toolbar.component.html',
  styleUrls: ['./summary-toolbar.component.scss'],
})
export class SummaryToolbarComponent implements OnInit {
  @Output() groupingIdsChanged = new EventEmitter<string[]>();

  groupingIds: string[] = [];
  allGroups$: Observable<SelectionGroupingModel[]>;
  toolbarPopupVisible = false;
  activeToolbarPopupTarget;
  activeToolbarButton;
  showNotifications$: Observable<boolean>;

  private missingLaborItemsFiltered$ = this.summaryFacade.areMissingLaborItemsFiltered$.pipe(
    map((filtered) => (filtered ? this.translocoService.translate('newSummary.notifications.missingLaborHeading') : ''))
  );

  private missingPriceItemsFiltered$ = this.summaryFacade.areMissingPriceItemsFiltered$.pipe(
    map((filtered) => (filtered ? this.translocoService.translate('newSummary.notifications.missingPriceHeading') : ''))
  );

  private pricingUpdateItemsFiltered$ = this.summaryFacade.arePricingUpdateItemsFiltered$.pipe(
    map((filtered) =>
      filtered ? this.translocoService.translate('newSummary.notifications.pricingUpdateHeading') : ''
    )
  );

  notificationFilteredLabel$ = combineLatest([
    this.missingLaborItemsFiltered$,
    this.missingPriceItemsFiltered$,
    this.pricingUpdateItemsFiltered$,
  ]).pipe(
    map((filtered: string[]) => {
      const filteredLabel = filtered.filter((filteredLabel) => !!filteredLabel);
      return filteredLabel.length > 0 ? filteredLabel[0] : '';
    })
  );

  showNotificationsFilteredLabel$ = this.notificationFilteredLabel$.pipe(map((filteredLabel) => !!filteredLabel));

  constructor(
    private notificationService: NotificationService,
    private groupingService: GroupingService,
    private summaryFacade: SummaryFacade,
    private translocoService: TranslocoService
  ) {}

  ngOnInit() {
    this.allGroups$ = this.groupingService.allGroups$;
    this.showNotifications$ = this.notificationService.notifications$.pipe(
      tap((notifications) => {
        this.toolbarPopupVisible = this.toolbarPopupVisible && notifications.length > 0;
      }),
      map((notifications) => notifications.length >= 1)
    );

    this.groupingService.selectedGroupIds$.subscribe((data) => {
      this.groupingIds = data;
    });
  }

  onItemGroupingsChanged() {
    this.groupingService.setSelectedGroups(this.groupingIds);
  }

  onToolbarButtonClicked = (_, toolbarButtonKey) => {
    this.activeToolbarButton = toolbarButtonKey;
    this.activeToolbarPopupTarget = '#' + toolbarButtonKey;
    this.toolbarPopupVisible = !this.toolbarPopupVisible;
  };

  onShown(event) {
    setTimeout((_) => event.component.repaint()); // Immediately redraw popup in order to resize to contents
  }

  onContentReady(e) {
    // Unable to remove padding without use of ng-deep so having to force it here to keep change local to component
    const contentElement = e.component.content();
    e.component['_$content'][0].style.padding = contentElement.style.padding = '0';
  }

  clearNotificationsFilter() {
    this.summaryFacade.clearNotificationsFilter();
  }

  closeOnOutsideClick = (event: { target: HTMLElement }) => {
    return !($(this.activeToolbarPopupTarget).find(event.target).length > 0);
  };
}
