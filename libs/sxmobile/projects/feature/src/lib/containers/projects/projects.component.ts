import { Component, OnDestroy } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Router } from '@angular/router';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { Observable, Subject } from 'rxjs';
import { SxmobileQuickListFacade } from '@hcworkspace/sxmobile/quick-list/data-access';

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
    private projectsFacade: SxmobileProjectsFacade,
    // TODO Create hierarchy store in future and get rid of this declaration
    private quickListFacade: SxmobileQuickListFacade
  ) {}

  ngOnInit() {
    this.allUserProjectsItems$ = this.projectsFacade.allUserProjectsItems$;
    this.projectsFacade.setSelectedProject(null);
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onProjectClick(project: ProcurementProject) {
    // TODO Create hierarchy store in future and use only shared or project store
    this.quickListFacade.resetActiveQuickList();
    this.projectsFacade.setSelectedProject(project);
    this.router.navigate([`/projects/${project.id}`]);
  }
}
