import { Component, DestroyRef, inject, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectsComponent as SharedProjectsComponent } from '@hcworkspace/shared/platform/projects/feature';
import { MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@jsverse/transloco';
import { featureScopeName } from '../../transloco.scope';

@Component({
  selector: 'mep-estimation-projects',
  templateUrl: './projects.component.html',
  styleUrls: ['./projects.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectsComponent {
  @ViewChild('projectsGrid', { static: true }) projectsGrid: SharedProjectsComponent;
  private readonly destroy: DestroyRef = inject(DestroyRef);

  toolbarItems: MEPToolbarItem[] = [];
  translocoScopeName = featureScopeName;
  constructor(
    private router: Router,
    private projectsFacade: ProjectsFacade
  ) {}

  onCloseManageProjectPopup() {
    this.projectsGrid.isManageProjectPopUpVisible = false;
    this.projectsFacade.clearSelectedProjectUsers();
  }

  onChildGridRowDblClick = (e: { data: { id: string } }) => {
    this.projectsFacade.selectProject(e.data.id);
    this.router.navigateByUrl(`/jobs`);
  };
}
