import { Component, EventEmitter, OnDestroy, OnInit } from '@angular/core';
import { AddressResponse } from '@hcworkspace/shared/platform/projects/model';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  CardModel,
  ProcurementProject,
  ProcurementProjectResponse,
} from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { filter, takeUntil } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { BomsService } from '../../../services/boms.service';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit, OnDestroy {
  loadErpProjectsEvent: EventEmitter<boolean> = new EventEmitter<boolean>();

  private readonly unsubscribe$ = new Subject<void>();

  bomsCardModel: CardModel;
  quotesAndOrdersCardModel: CardModel;
  projectDetails: ProcurementProject;
  isManageProjectPopUpVisible: boolean;
  addressResponse = new AddressResponse();

  constructor(
    private projectsFacade: SxuiProjectsFacade,
    private transloco: TranslocoService,
    private stateService: StateService,
    private bomsService: BomsService
  ) {}

  ngOnInit() {
    this.bomsCardModel = {
      id: 'bomCard',
      titleId: 'bomCardTitle',
      title: 'procurementProjects.boms',
      imageId: 'bomCardImage',
      image: 'bom',
      totalId: 'bomTotal',
      totalsText: '',
    };
    this.quotesAndOrdersCardModel = {
      id: 'quotesAndOrdersCard',
      titleId: 'orderCardTitle',
      title: 'procurementProjects.quotesAndOrders',
      imageId: 'orderCardImage',
      image: 'orders',
      totalId: 'orderTotal',
      totalsText: '',
    };
    this.projectsFacade.selectedProject$
      .pipe(
        filter((selectedProject) => !!selectedProject),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((selectedProject) => {
        this.mapToProjectDetails(selectedProject as ProcurementProjectResponse);
      });

      this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
        this.bomsService.loadAllBoms(selectedProject.id)
        this.stateService.loadOrderSummariesByProjectId(selectedProject.id);
      });

      this.stateService.address$.pipe(filter((address) => !!address), takeUntil(this.unsubscribe$)).subscribe((addressResponse) => {
        this.addressResponse = addressResponse;
      });

      this.projectsFacade.boms$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
        if(response?.totalItems === undefined){
          this.bomsCardModel.totalsText = `0 ${this.transloco.translate('procurementProjects.boms')}`
        } else {
          this.bomsCardModel.totalsText = response?.totalItems === 1
          ? `${response?.totalItems} ${this.transloco.translate('procurementProjects.bom')}`
          : `${response?.totalItems} ${this.transloco.translate('procurementProjects.boms')}`;
        }
      });

      this.stateService.orderSummaries$.pipe(takeUntil(this.unsubscribe$)).subscribe((orderSummaries) => {
        if(orderSummaries?.totalItems === undefined){
          this.quotesAndOrdersCardModel.totalsText = `0 ${this.transloco.translate('procurementProjects.quotesAndOrders')}`
        } else {
          this.quotesAndOrdersCardModel.totalsText = orderSummaries?.totalItems === 1
          ? `${orderSummaries?.totalItems} ${this.transloco.translate('procurementProjects.quoteAndOrder')}`
          : `${orderSummaries?.totalItems} ${this.transloco.translate('procurementProjects.quotesAndOrders')}`;
        }
      });
  }

  mapToProjectDetails(currentProjectDetails: ProcurementProjectResponse) {
    this.projectDetails = {
      id: currentProjectDetails.id,
      name: currentProjectDetails.name,
      description: currentProjectDetails.description,
      startDate: currentProjectDetails.startDate,
      endDate: currentProjectDetails.endDate,
      licenseId: currentProjectDetails.license.id,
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
