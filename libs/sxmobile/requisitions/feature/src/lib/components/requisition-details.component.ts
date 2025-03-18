import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, Subject, takeUntil } from 'rxjs';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { SxmobileRequisitionsFacade } from '@hcworkspace/sxmobile/requisitions/data-access';
import { Urls } from '@hcworkspace/sxmobile/projects/feature';
import { RequisitionDetails, RequisitionStatuses } from '@hcworkspace/sxmobile/requisitions/model';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-requisition-details',
  templateUrl: './requisition-details.component.html',
  styleUrl: './requisition-details.component.scss',
  standalone: false,
})
export class RequisitionDetailsComponent implements OnInit, OnDestroy {
  breadCrumbs$: Observable<Breadcrumb[]>;
  showSpinner: boolean = true;
  private readonly unsubscribe$ = new Subject<void>();
  selectedRequisition: RequisitionDetails;
  readonly RequisitionStatuses = RequisitionStatuses;
  productImageLoadStateMap = {};

  constructor(
    private requisitionsFacade: SxmobileRequisitionsFacade,
    private route: ActivatedRoute
  ) {}

  onItemSelected($event: number) {
    this.requisitionsFacade.requisitionBreadcrumbsChanged($event);
  }

  ngOnInit() {
    this.loadRequisitionDetailsHandler();
  }

  loadRequisitionDetailsHandler(): void {
    this.breadCrumbs$ = this.requisitionsFacade.requisitionBreadcrumbs$;

    this.requisitionsFacade.setRequisitionBreadcrumbs([
      {
        id: 'requisitions',
        name: 'Requisitions',
        path: Urls.requisitions,
      },
    ]);

    const requisitionId = this.route.snapshot.paramMap.get('requisitionId') || '';
    this.requisitionsFacade.setSelectedRequisitionId(requisitionId);

    this.requisitionsFacade.loadRequisitionById(requisitionId);

    this.requisitionsFacade.getRequisitionDetails$.pipe(takeUntil(this.unsubscribe$)).subscribe((requisition) => {
      this.selectedRequisition = requisition;

      if (this.selectedRequisition?.id) {
        this.setBreadCrumbs();
      }
    });

    this.requisitionsFacade.isRequisitionByIdLoaSuccess$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => (this.showSpinner = false));

    this.requisitionsFacade.isRequisitionByIdLoadFailure$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(() => (this.showSpinner = false));
  }

  setBreadCrumbs() {
    this.requisitionsFacade.addNewBreadcrumb({
      id: 'requisition-details',
      name: `${this.selectedRequisition?.requisitionName}`,
    });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    this.selectedRequisition = null;
    this.requisitionsFacade.resetRequisitionDetails();
  }

  setImageLoadedState(id: string): void {
    this.productImageLoadStateMap[id] = true;
  }
}
