import { Component, OnInit } from '@angular/core';
import { ProjectFacade, Project, initializeProject, ViewComponent } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of, Subject } from 'rxjs';
import { Store } from '@ngrx/store';

@Component({
  selector: 'hcworkspace-singlelinediagram',
  templateUrl: './singlelinediagram.component.html',
  styleUrls: ['./singlelinediagram.component.scss'],
})
export class SingleLineDiagramComponent  implements OnInit {
  constructor(private projectFacade: ProjectFacade,private readonly store: Store<Project>,
    private route: ActivatedRoute, private readonly router: Router) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.projectName = '';
    this.isLoaded$ = of(false);
    this.isRefreshed$ = of(false);
    this.components$ = of([]);
  }

  public projectId: string;
  isLoaded$: Observable<boolean>;
  isRefreshed$: Observable<boolean>;
  components$: Observable<ViewComponent[]>;
  projectName: string;

  ngOnInit(): void {
    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.projectFacade.isLoaded$;
      this.isRefreshed$ = this.projectFacade.isRefreshed$;
      this.projectId = routeParams['projectId'];
      this.initializeProject(this.projectId);
    });
  }

  initializeProject(prjId: string): void {
    this.store.dispatch(initializeProject({projectId: prjId}));
    this.projectFacade.fetchedComponents$.pipe().subscribe((components => {
      if(components !== null && components !== undefined){
        this.components$ = of(components);
      }
    }));
    this.projectFacade.fetchedProject$.pipe().subscribe((project => {
      if(project !== null && project !== undefined){
        this.projectName = project.name ?? '';
      }
    }));
  }

  refresh(): void{
    this.store.dispatch(initializeProject({projectId: this.projectId}));
  }

}
