import { Component, OnDestroy } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject } from 'rxjs';

@Component({
  selector: 'mep-projects',
  styleUrl: './projects.component.scss',
  templateUrl: './projects.component.html',
})
export class ProjectsComponent implements OnDestroy {
  projects: ProcurementProject[] = [];
  private readonly unsubscribe = new Subject<void>();
  allUserProjectsItems$: Observable<ProcurementProject[]>;

  constructor(
    private router: Router,
    private projectsFacade: SxmobileProjectsFacade
  ) {}

  ngOnInit() {
    this.allUserProjectsItems$ = this.projectsFacade.allUserProjectsItems$;
    this.projectsFacade.setSelectedProject(null);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onProjectClick(project: ProcurementProject) {
    this.projectsFacade.resetActiveQuickList();
    this.projectsFacade.setSelectedProject(project);
    this.router.navigate([`/projects/${project.id}`]);
  }
}
