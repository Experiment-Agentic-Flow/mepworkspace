import { Component, OnDestroy, OnInit } from '@angular/core';
import { combineLatest, map, Observable, Subject, takeUntil } from 'rxjs';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { Paginated, RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-requisition-details',
  templateUrl: './requisition-details.component.html',
  styleUrl: './requisition-details.component.scss',
  standalone: false,
})
export class RequisitionDetailsComponent implements OnInit, OnDestroy {
  showSpinner: boolean = true;
  private readonly unsubscribe$ = new Subject<void>();
  selectedRequisition: RequisitionDetails;
  readonly RequisitionStatuses = RequisitionStatuses;
  productImageLoadStateMap = {};
  loadFailure: boolean = false;
  requisitionItems$: Observable<RequisitionDetails[]>;
  windowRef = window;

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.loadRequisitionDetailsHandler();
  }

  loadRequisitionDetailsHandler(): void {
    const requisitionId = this.route.snapshot.paramMap.get('requisitionId') || '';
    this.requisitionsFacade.setSelectedRequisitionId(requisitionId);

    this.requisitionsFacade.loadRequisitionById(requisitionId);

    this.requisitionItems$ = this.requisitionsFacade.getRequisitionItems$.pipe(
      map((paginated: Paginated<RequisitionDetails>) => paginated.items)
    );

    combineLatest([
      this.requisitionItems$.pipe(map(items => items.find(item => item.id === requisitionId))),
      this.requisitionsFacade.getRequisitionDetails$
    ])
    .pipe(takeUntil(this.unsubscribe$))
    .subscribe(([requisitionItem, requisitionDetails]) => {
      if (requisitionItem) {
        // Combine details with the found item
        this.selectedRequisition = { ...requisitionItem, ...requisitionDetails };
      }
    });

    this.requisitionsFacade.isRequisitionByIdLoadSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.showSpinner = false;
      });

    this.requisitionsFacade.isRequisitionByIdLoadFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() =>  {
        this.showSpinner = false;
        this.loadFailure = true;
      });
  }

  getFormattedRequisitionName(): string {
    if (!this.selectedRequisition || !this.selectedRequisition.requisitionName) {
      return '';
    }

    return this.selectedRequisition.requisitionName.replace(/,/g, '');
  }

  setImageLoadedState(id: string): void {
    this.productImageLoadStateMap[id] = true;
  }

  reloadPage() {
    this.windowRef.location.reload();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.selectedRequisition = null;
    this.requisitionsFacade.resetRequisitionDetails();
  }
}