import { Component, OnDestroy } from '@angular/core';
import { ProcurementProject } from '@hcworkspace/sxmobile/projects/model';
import { Router } from "@angular/router";
import { takeUntil } from "rxjs/operators";
import { SxmobileProjectsFacade } from "@hcworkspace/sxmobile/projects/data-access";
import { Subject } from "rxjs";

@Component({
  selector: 'mep-projects',
  styleUrl: './projects.component.scss',
  templateUrl: './projects.component.html',
})
export class ProjectsComponent implements OnDestroy {
  projects: ProcurementProject[] = [];
  private readonly unsubscribe = new Subject<void>();


  constructor(private router: Router,
              private projectsFacade: SxmobileProjectsFacade) {
  }

  ngOnInit() {
    this.projectsFacade.allUserProjects$.pipe(takeUntil(this.unsubscribe)).subscribe((projects) => {
      this.projects = [...this.projects, ...projects.items];
    });
  }

  ngOnDestroy() {
    this.unsubscribe.next();
  }

  onProjectClick(project: ProcurementProject) {
    this.router.navigate([`/projects/${project.id}`]);
  }
}
