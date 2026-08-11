import { ScrollingModule } from '@angular/cdk/scrolling';
import { Component, EventEmitter, Input, OnDestroy, Output, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { SharedPlatformProjectsFeatureModule } from '@hcworkspace/shared/platform/projects/feature';
import { Project, ProjectStatus } from '@hcworkspace/shared/platform/projects/model';
import { TranslocoDirective } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { cloneDeep } from 'lodash';
import { Subject } from 'rxjs';
import { skip, takeUntil, withLatestFrom } from 'rxjs/operators';

@Component({
  selector: 'mep-set-project',
  imports: [SharedPlatformProjectsFeatureModule, DxPopupModule, ScrollingModule, FormsModule, TranslocoDirective],
  templateUrl: './set-project.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrls: ['./set-project.component.scss'],
})
export class SetProjectComponent implements OnDestroy {
  @Input() projectMode: 'create' | 'select';
  @Output() onClose = new EventEmitter<void>();

  private unsubscribe$ = new Subject<void>();
  private existingProjects: Project[];
  protected selectedEstimate: Estimate;

  isDrawingsWithoutConnectEnabled = true;
  filterProjectsText: string;
  filteredProjects: Project[];
  selectedExistingProjectId = '';
  isSelectProjectButtonEnabled = false;

  constructor(
    private projectsFacade: ProjectsFacade,
    private estimatesFacade: EstimatesFacade
  ) {
    this.projectsFacade.allUserProjects$.pipe(takeUntil(this.unsubscribe$)).subscribe((projects) => {
      this.existingProjects = this.filteredProjects = projects;
    });

    this.estimatesFacade.selectedEstimate$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimate) => {
      this.selectedEstimate = cloneDeep(estimate);
    });

    this.projectsFacade.projectStatus$
      .pipe(skip(1), withLatestFrom(this.projectsFacade.selectedProjectId$), takeUntil(this.unsubscribe$))
      .subscribe(([status, projectId]) => {
        if (status === ProjectStatus.CreateProjectSuccess) {
          this.selectedEstimate.projectId = projectId;
          this.estimatesFacade.updateSelectedEstimate(this.selectedEstimate);
        }
      });

    this.projectsFacade.loadCustomerProjects();
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  onCloseCreateProjectModal() {
    this.onClose.next();
  }

  onContentReady(e) {
    const contentElement = e.component.content();

    // see: https://supportcenter.devexpress.com/ticket/details/t228438/it-is-not-possible-to-scroll-the-content-inside-dxpopup-drop-down-window-using-mouse-wheel
    contentElement.onmousewheel = function (e) {
      e.stopPropagation();
    };
  }

  handleProjectSearch(searchText: string) {
    this.filteredProjects = this.existingProjects.filter((project) =>
      project.name.toLowerCase().includes(searchText.toLowerCase())
    );
  }

  selectProject() {
    this.selectedEstimate.projectId = this.selectedExistingProjectId;
    this.projectsFacade.selectProject(this.selectedEstimate.projectId);
    this.estimatesFacade.updateSelectedEstimate(this.selectedEstimate);
  }

  selectProjectFromList(projectId: string) {
    if (projectId) {
      this.isSelectProjectButtonEnabled = true;
      this.selectedExistingProjectId = projectId;
    }
  }

  cancel() {
    this.onClose.next();
    this.isSelectProjectButtonEnabled = false;
    this.selectedExistingProjectId = '';
    this.filteredProjects = this.existingProjects;
  }
}
