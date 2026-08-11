import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  ProjectFacade,
  Project,
  createProject,
  deleteProject,
  initializeMyProjects,
} from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
@Component({
  selector: 'mep-createproject',
  templateUrl: './createproject.component.html',
  styleUrls: ['./createproject.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CreateProjectComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  projectName: string = 'My Project';
  regulations: any[] = [
    { reg: Regulation.Uk, display: 'UK' },
    { reg: Regulation.UkAmendment2, display: 'UK Amd 2' },
    { reg: Regulation.UkAmendment3, display: 'UK Amd 3' },
    { reg: Regulation.UkAmendment4, display: 'UK Amd 4' },
    { reg: Regulation.Dewa, display: 'DEWA' },
    { reg: Regulation.Addc, display: 'ADDC' },
    { reg: Regulation.Nen, display: 'NEN' },
    { reg: Regulation.Nen2020, display: 'NEN 2020' },
    { reg: Regulation.Iec, display: 'IEC' },
    { reg: Regulation.Vde, display: 'VDE' },
    { reg: Regulation.Vde2023, display: 'VDE 2023' },
  ];
  regulation: string = '';
  myProjectIds$: BehaviorSubject<string[]>;

  constructor(
    private projectFacade: ProjectFacade,
    private readonly store: Store<Project>,
    private route: ActivatedRoute,
    private readonly router: Router
  ) {
    this.myProjectIds$ = new BehaviorSubject(<string[]>[]);
  }
  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }

  ngOnInit(): void {
    this.store.dispatch(initializeMyProjects());
    var sub1 = this.projectFacade.fetchedMyProjects$.pipe().subscribe((projIds) => {
      this.myProjectIds$.next(projIds!);
    });
    this.subscriptions.push(sub1);

    this.regulation = this.regulations[0].display;
    var sub2 = this.projectFacade.createdProject$.pipe().subscribe((created) => {
      if (created !== undefined) {
        this.router.navigate(['/project/' + created]);
      }
    });
    this.subscriptions.push(sub2);
  }

  create(): void {
    const r = this.regulations.find((p) => p.display === this.regulation);
    this.store.dispatch(createProject({ name: this.projectName, regulation: r.reg }));
  }

  editLink(projectId: string): string {
    return '/project/' + projectId;
  }

  delete(projectId: string): void {
    this.store.dispatch(deleteProject({ projectId: projectId }));
  }
}
