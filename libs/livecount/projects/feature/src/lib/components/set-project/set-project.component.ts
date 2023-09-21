import { Component, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { Subject } from 'rxjs';
import { skip, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-set-project',
  templateUrl: './set-project.component.html',
  styleUrls: ['./set-project.component.scss'],
})
export class SetProjectComponent implements OnDestroy {
  private existingProjects: ProjectResponse[];
  private selectedEstimate: Estimate;
  private unsubscribe = new Subject<void>();
  filteredProjects: ProjectResponse[];
  selectedExistingProjectId = '';
  filterProjectsText: string;
  isSelectProjectPopupVisible = true;
  isCreateNewPopupVisible = false;
  isSelectExistingProjectPopupVisible = false;
  isSelectProjectButtonEnabled = false;

  constructor(
    private projectsFacade: ProjectsFacade,
    private estimatesFacade: EstimatesFacade,
    private router: Router
  ) {
    this.projectsFacade.allUserProjects$.pipe(takeUntil(this.unsubscribe)).subscribe((projects) => {
      this.existingProjects = this.filteredProjects = projects;
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeUntil(this.unsubscribe)).subscribe((estimate) => {
      this.selectedEstimate = estimate;
    });

    this.projectsFacade.projectStatus$
      .pipe(skip(1), withLatestFrom(this.projectsFacade.selectedProjectId$), takeUntil(this.unsubscribe))
      .subscribe(([status, projectId]) => {
        if (status === ProjectStatus.CreateProjectSuccess) {
          this.selectedEstimate.projectId = projectId;
          this.estimatesFacade.editEstimate(this.selectedEstimate);
          this.router.navigate(['drawings']);
        }
      });

    this.projectsFacade.loadCustomerProjects();
  }

  createNew() {
    this.isSelectProjectPopupVisible = false;
    this.isCreateNewPopupVisible = true;
  }

  selectExisting() {
    this.isSelectProjectPopupVisible = false;
    this.isSelectExistingProjectPopupVisible = true;
  }

  onCloseCreateProjectModal(ev) {
    this.isSelectProjectPopupVisible = true;
    this.isCreateNewPopupVisible = false;
  }

  handleProjectSearch(searchText: string) {
    this.filteredProjects = this.existingProjects.filter((project) =>
      project.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }

  onContentReady(e) {
    const contentElement = e.component.content();

    // see: https://supportcenter.devexpress.com/ticket/details/t228438/it-is-not-possible-to-scroll-the-content-inside-dxpopup-drop-down-window-using-mouse-wheel
    contentElement.onmousewheel = function (e) {
      e.stopPropagation();
    };
  }

  selectProjectFromList(projectId: string) {
    if (projectId) {
      this.isSelectProjectButtonEnabled = true;
      this.selectedExistingProjectId = projectId;
    }
  }

  cancel() {
    this.isSelectProjectPopupVisible = true;
    this.isSelectExistingProjectPopupVisible = false;
    this.isSelectProjectButtonEnabled = false;
    this.selectedExistingProjectId = '';
    this.filteredProjects = this.existingProjects;
  }

  selectProject() {
    this.selectedEstimate.projectId = this.selectedExistingProjectId;
    this.estimatesFacade.editEstimate(this.selectedEstimate);
    this.router.navigate(['drawings']);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }
}
