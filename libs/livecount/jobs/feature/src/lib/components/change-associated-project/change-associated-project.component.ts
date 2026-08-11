import { Component, ChangeDetectionStrategy } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { AUX_OUTLET_NAME } from '@hcworkspace/shared/application/navigation/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { Project } from '@hcworkspace/shared/platform/projects/model';

@Component({
  selector: 'change-associated-project',
  templateUrl: './change-associated-project.component.html',
  styleUrls: ['./change-associated-project.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ChangeAssociatedProjectComponent {
  selectedProject: Project;
  selectedEstimate: Estimate;
  creatingNewProject = false;

  constructor(
    private router: Router,
    private projectsFacade: ProjectsFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    this.projectsFacade.selectedProject$.pipe(takeUntilDestroyed()).subscribe((selectedProject) => {
      this.selectedProject = selectedProject;
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeUntilDestroyed()).subscribe((selectedEstimate) => {
      this.selectedEstimate = selectedEstimate;
    });

    this.projectsFacade.loadCustomerProjects();
  }

  onSelectionChanged(event: Project) {
    this.selectedProject = event;
  }

  onCreateNewProjectOptionClicked() {
    this.creatingNewProject = true;
  }

  onCloseCreateProjectModal(event: { createdProjectId?: string }) {
    this.creatingNewProject = false;

    if (event.createdProjectId) {
      this.editSelectedEstimate(event.createdProjectId);
    }
    this.onClose();
  }

  onSave() {
    this.editSelectedEstimate(this.selectedProject.id);
    this.onClose();
  }

  private editSelectedEstimate(projectId: string) {
    const estimateToEdit = { ...this.selectedEstimate, projectId };
    this.estimatesFacade.updateSelectedEstimate(estimateToEdit);
  }

  onClose() {
    //remove outlet route
    const outlets = {};
    outlets[AUX_OUTLET_NAME] = null;

    this.router.navigate([{ outlets: outlets }]);
  }
}
