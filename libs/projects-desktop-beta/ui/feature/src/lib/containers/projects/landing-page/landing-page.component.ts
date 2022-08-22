import { Component, OnDestroy, OnInit } from '@angular/core';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { BomService, projects-desktop-betaProjectsFacade } from '@hcworkspace/projects-desktop-beta/ui/data-access';
import {
  CardModel,
  ProcurementProject,
  ProcurementProjectResponse,
} from '@hcworkspace/projects-desktop-beta/ui/model';
import { TranslocoService } from '@ngneat/transloco';
import { Subject } from 'rxjs';
import { filter, switchMap, takeUntil, tap } from 'rxjs/operators';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  bomsCardModel: CardModel;
  ordersCardModel: CardModel;
  projectDetails: ProcurementProject;
  isManageProjectPopUpVisible: boolean;

  constructor(
    private projectsFacade: projects-desktop-betaProjectsFacade,
    private bomService: BomService,
    private transloco: TranslocoService
  ) {}

  ngOnInit() {
    this.bomsCardModel = {
      title: 'procurementProjects.boms',
      image: 'bom',
      totalsText: ''
    };
    this.ordersCardModel = {
      title: 'procurementProjects.orders',
      image: 'orders',
      totalsText: ''
    };
    this.projectsFacade.selectedProject$
      .pipe(
        filter((selectedProject) => !!selectedProject),
        tap((selectedProject) => {
          this.mapToProjectDetails(selectedProject as ProcurementProjectResponse);
        }),
        switchMap((selectedProject: ProjectResponse) => {
          return this.bomService.getBomsCount(selectedProject.id);
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((count) => {
        this.bomsCardModel.totalsText =
          count === 1
            ? `${count} ${this.transloco.translate('procurementProjects.bom')}`
            : `${count} ${this.transloco.translate('procurementProjects.boms')}`;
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
      },
    };
  }

  onCloseManageProjectPopup() {
    this.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onEditProjectClicked() {
    this.isManageProjectPopUpVisible = true;
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
