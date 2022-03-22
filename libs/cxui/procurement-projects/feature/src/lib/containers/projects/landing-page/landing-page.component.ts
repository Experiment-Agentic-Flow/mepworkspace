import { Component, OnDestroy, OnInit } from '@angular/core';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import {
  CardModel,
  ProcurementProject,
  ProcurementProjectResponse,
} from '@hcworkspace/cxui/procurement-projects/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit, OnDestroy {
  private readonly unsubscribe$ = new Subject<void>();

  cardModel: CardModel;
  projectDetails: ProcurementProject;
  isManageProjectPopUpVisible: boolean;

  constructor(private projectsFacade: CxuiProjectsFacade) {}

  ngOnInit() {
    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      if (selectedProject) {
        this.mapToProjectDetails(selectedProject as ProcurementProjectResponse);
      }
    });

    this.cardModel = {
      title: 'procurementProjects.boms',
      image: 'bom',
      newsText: '1 New BOM',
      totalsText: '5 BOM',
    };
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
      address: currentProjectDetails.address?.text,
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
