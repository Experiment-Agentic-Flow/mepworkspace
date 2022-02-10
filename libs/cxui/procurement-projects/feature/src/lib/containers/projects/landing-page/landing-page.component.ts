import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CardModel, ProjectDetailsModel } from '@hcworkspace/cxui/procurement-projects/model';
import { CxuiProjectsFacade } from '@hcworkspace/cxui/procurement-projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit, OnDestroy {

  private readonly unsubscribe$ = new Subject<void>();

  projectId = null;
  cardModel: CardModel;
  projectDetails: ProjectDetailsModel;

  constructor(private route: ActivatedRoute, private projectsFacade: CxuiProjectsFacade) {}

  ngOnInit() {
    this.route.paramMap.pipe(takeUntil(this.unsubscribe$)).subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });

    if (this.projectId) {
      this.projectsFacade.selectProject(this.projectId);
    }

    this.projectsFacade.selectedProject$.pipe(takeUntil(this.unsubscribe$)).subscribe((selectedProject) => {
      if (selectedProject) {
        this.mapToProjectDetails(selectedProject);
      }
    });

    this.cardModel = {
      title: 'procurementProjects.boms',
      image: 'bom',
      newsText: '1 New BOM',
      totalsText: '5 BOM',
    };
  }

  mapToProjectDetails(currentProjectDetails: ProjectResponse) {
    this.projectDetails = {
      id: currentProjectDetails.id,
      name: currentProjectDetails.name,
      startDate: currentProjectDetails.startDate,
      completionDate: currentProjectDetails.endDate,
      createdOn: currentProjectDetails.createdOn,
      createdBy: `${currentProjectDetails.createdBy?.firstName} ${currentProjectDetails.createdBy?.lastName}`,
      address: currentProjectDetails.address?.text,
    };
  }

  ngOnDestroy(): void {
    this.unsubscribe$.next();
  }
}
