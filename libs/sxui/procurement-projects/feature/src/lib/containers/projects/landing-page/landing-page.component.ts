import { Component, EventEmitter, OnDestroy, OnInit } from '@angular/core';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  ProcurementProject,
  ProcurementProjectResponse,
} from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { Observable, Subject, of } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { BomsService } from '../../../services/boms.service';
import { OrderSummaryResponse } from '@hcworkspace/sxui/orders/model';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit, OnDestroy {
  loadErpProjectsEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  private readonly unsubscribe$ = new Subject<void>();

  projectDetails: ProcurementProject;
  isManageProjectPopUpVisible: boolean;
  addressResponse = new AddressResponse();
  orderSummaries$: Observable<OrderSummaryResponse[]> = of([]);

  constructor(
    private projectsFacade: SxuiProjectsFacade,
    private transloco: TranslocoService,
    private stateService: StateService,
    private bomsService: BomsService
  ) {}

  ngOnInit() {
    this.projectsFacade.selectedProject$
      .pipe(
        filter((selectedProject) => !!selectedProject),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((selectedProject) => {
        this.mapToProjectDetails(selectedProject as ProcurementProjectResponse);
      });

      this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
        this.bomsService.loadBomsByProjectId(selectedProject.id, 1, 25);
        this.stateService.loadOrderSummariesByProjectId(selectedProject.id, 1, 25);

        this.stateService.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
          if(result) {
            this.orderSummaries$ = of(result.items);
          }
        });
      });

      this.stateService.address$.pipe(filter((address) => !!address), takeUntil(this.unsubscribe$)).subscribe((addressResponse) => {
        this.addressResponse = addressResponse;
      });
  }

  mapToProjectDetails(currentProjectDetails: ProcurementProjectResponse) {
    this.projectDetails = {
      id: currentProjectDetails.id,
      name: currentProjectDetails.name,
      description: currentProjectDetails.description,
      startDate: currentProjectDetails.startDate,
      endDate: currentProjectDetails.endDate,
      licenseId: currentProjectDetails.license?.id,
      completionDate: currentProjectDetails.endDate,
      createdOn: currentProjectDetails.createdOn,
      createdBy: `${currentProjectDetails.createdBy?.firstName} ${currentProjectDetails.createdBy?.lastName}`,
      address: currentProjectDetails.address,
      procurement: {
        estimator: currentProjectDetails.procurement?.estimator ?? '',
        projectManager: currentProjectDetails.procurement?.projectManager ?? '',
        internalProjectId: currentProjectDetails.procurement?.internalProjectId ?? '',
        accountProjectId: currentProjectDetails.procurement?.accountProjectId ?? '',
        suppliers: currentProjectDetails.procurement?.suppliers ?? [],
        erpJobCode: currentProjectDetails.procurement?.erpJobCode ?? ''
      },
    };
  }

  onCloseManageProjectPopup() {
    this.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onEditProjectClicked() {
    this.loadErpProjectsEvent.emit();
    this.isManageProjectPopUpVisible = true;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
