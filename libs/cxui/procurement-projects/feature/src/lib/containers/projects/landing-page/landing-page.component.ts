import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CardModel, ProjectDetailsModel } from '@hcworkspace/cxui/procurement-projects/model';
import { ProjectsFacade } from '@hcworkspace/shared/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/projects/model';
import { filter, take, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-landing-page',
  templateUrl: './landing-page.component.html',
  styleUrls: ['./landing-page.component.scss'],
})
export class LandingPageComponent implements OnInit {
  projectId = null;
  cardModel: CardModel;
  projectDetails: ProjectDetailsModel;

  constructor(private route: ActivatedRoute, private projectsFacade: ProjectsFacade) {}

  ngOnInit() {
    this.route.paramMap.subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });

    this.projectsFacade.allUserProjects$
      .pipe(
        withLatestFrom(this.projectsFacade.isLoaded$),
        filter(([_, areProjectsLoaded]) => areProjectsLoaded),
        take(1)
      )
      .subscribe(([allProjetcts, _]) => {
        const currentProjectDetails = allProjetcts.find((project) => project.id === this.projectId);
        this.mapToProjectDetails(currentProjectDetails);
      });

    this.cardModel = {
      title: 'procurementProjects.boms',
      image: 'bom',
      newsText: '1 New BOM',
      totalsText: '5 BOM',
    };
  }

  mapToProjectDetails(currentProjectDetails: ProjectResponse) {
    if (!currentProjectDetails) {
      return;
    }
    this.projectDetails = {
      id: currentProjectDetails.id,
      name: currentProjectDetails.name,
      startDate: currentProjectDetails.startDate,
      completionDate: currentProjectDetails.endDate,
      createdOn: currentProjectDetails.createdOn,
      createdBy: currentProjectDetails.modifiedBy?.firstName + ' ' + currentProjectDetails.modifiedBy?.lastName,
      address: currentProjectDetails.address?.text,
    };
  }
}
