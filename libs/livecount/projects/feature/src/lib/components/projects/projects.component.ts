import { Component, DestroyRef, inject, ViewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { defaultLinkToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-estimation-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
})
export class ProjectsComponent {
  @ViewChild('projectsGrid', { static: true })
  private readonly destroy: DestroyRef = inject(DestroyRef);
  projectsGrid: SharedProjectsComponent;

  toolbarItems: MEPToolbarItem[] = [];

  constructor(
    private router: Router,
    private projectsFacade: ProjectsFacade,
    private translocoService: TranslocoService,
    private featureFlagsApi: FeatureFlagsApi
  ) {
    //TODO: Remove this when the feature flag is removed HON-28991
    this.featureFlagsApi.featureFlagData$.pipe(takeUntilDestroyed(this.destroy)).subscribe((featureFlagData) => {
      if (!featureFlagData.LC_AllJobsPage) {
        this.setAdditionalGridToolbarItems();
      }
    });
  }

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onChildGridRowDblClick = (e: { data: { id: string } }) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/jobs`);
  };

  setAdditionalGridToolbarItems() {
    this.toolbarItems = [
      {
        ...defaultLinkToolbarItem,
        text: this.translocoService.translate(`${featureScopeName}.jobsWithoutProject`),
        id: 'jobsWithoutProjectsLink',
        url: '/jobs',
        location: 'after',
        itemClicked: (action: MEPToolbarItem) => {
          this.projectsFacade.selectProject(NO_PROJECT);
        },
      },
    ];
  }
}
