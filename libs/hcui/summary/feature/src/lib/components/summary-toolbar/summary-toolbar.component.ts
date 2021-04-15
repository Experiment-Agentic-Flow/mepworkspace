import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { SelectionGroupingModel } from '@hcworkspace/shared/ui';
import { NotificationService } from '../../services/notification.service';
import { combineLatest, Observable } from 'rxjs';
import { GroupingService } from '../../services/grouping.service';
import { map, takeWhile, tap } from 'rxjs/operators';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { TranslocoService } from '@ngneat/transloco';
@Component({
  selector: 'mep-summary-toolbar',
  templateUrl: './summary-toolbar.component.html',
  styleUrls: ['./summary-toolbar.component.scss'],
})
export class SummaryToolbarComponent implements OnInit, OnDestroy {
  @Output() groupingIdsChanged = new EventEmitter<string[]>();

  groupingIds: string[] = [];
  allGroups$: Observable<SelectionGroupingModel[]>;
  toolbarPopupVisible = false;
  activeToolbarPopupTarget;
  activeToolbarButton;
  showNotifications$: Observable<boolean>;

  private areMissingLaborItemsFiltered = false;
  private areMissingPriceItemsFiltered = false;
  private arePricingUpdateItemsFiltered = false;

  private isAlive = true;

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

    combineLatest([
      this.summaryFacade.areMissingLaborItemsFiltered$,
      this.summaryFacade.areMissingPriceItemsFiltered$,
      this.summaryFacade.arePricingUpdateItemsFiltered$,
    ])
      .pipe(takeWhile(() => this.isAlive))
      .subscribe(([areMissingLaborItemsFiltered, areMissingPriceItemsFiltered, arePricingUpdateItemsFiltered]) => {
        this.areMissingLaborItemsFiltered = areMissingLaborItemsFiltered;
        this.areMissingPriceItemsFiltered = areMissingPriceItemsFiltered;
        this.arePricingUpdateItemsFiltered = arePricingUpdateItemsFiltered;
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

  get isNotificationFilterApplied() {
    return this.areMissingLaborItemsFiltered || this.areMissingPriceItemsFiltered || this.arePricingUpdateItemsFiltered;
  }

  get notificationFilteredTypeLabel() {
    if (this.areMissingLaborItemsFiltered) {
      return this.translocoService.translate('newSummary.notifications.missingLaborHeading');
    } else if (this.areMissingPriceItemsFiltered) {
      return this.translocoService.translate('newSummary.notifications.missingPriceHeading');
    } else if (this.arePricingUpdateItemsFiltered) {
      return this.translocoService.translate('newSummary.notifications.pricingUpdateHeading');
    }

    return '';
  }

  clearNotificationsFilter() {
    this.summaryFacade.clearNotificationsFilter();
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
