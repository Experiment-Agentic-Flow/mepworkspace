import { Component, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/shared/model';
import { Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject } from 'rxjs';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/shared/data-access';

@Component({
  selector: 'mep-projects',
  styleUrl: './projects.component.scss',
  templateUrl: './projects.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectsComponent implements OnDestroy {
  projects: ProcurementProject[] = [];
  private readonly unsubscribe = new Subject<void>();
  allUserProjectsItems$: Observable<ProcurementProject[]>;

  constructor(
    private readonly router: Router,
    private readonly projectsFacade: SxmobileProjectsFacade,
    private readonly quickListFacade: SxmobileQuickListFacade
  ) {}

  ngOnInit() {
    this.allUserProjectsItems$ = this.projectsFacade.allUserProjectsItems$;
    this.projectsFacade.setSelectedProject(null);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onProjectClick(project: ProcurementProject) {
    this.quickListFacade.resetActiveQuickList();
    this.projectsFacade.setSelectedProject(project);
    this.router.navigate([`/projects/${project.id}`]);
  }
}
