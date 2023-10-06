import { Component, OnInit } from '@angular/core';
import { ProjectFacade, Project, initializeProject, ViewComponent } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { ComponentViewFactory } from '../../positioner/ComponentViewFactory';
import { IComponentView } from '../../positioner/IComponentView';
import { ComponentPositioner } from '../../positioner/componentpositioner';

@Component({
  selector: 'hcworkspace-singlelinediagram',
  templateUrl: './singlelinediagram.component.html',
  styleUrls: ['./singlelinediagram.component.scss'],
})
export class SingleLineDiagramComponent  implements OnInit {
  constructor(private projectFacade: ProjectFacade,private readonly store: Store<Project>,
    private route: ActivatedRoute, private readonly router: Router) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.isLoaded$ = of(false);
    this.components$ = of([]);
  }

  public projectId: string;
  isLoaded$: Observable<boolean>;
  components$: Observable<IComponentView[]>;

  ngOnInit(): void {
    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.projectFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.initializeProject(this.projectId);
    });
  }

  initializeProject(prjId: string): void {
    this.store.dispatch(initializeProject({projectId: prjId}));

    this.projectFacade.fetchedProject$.pipe().subscribe((project => {
      if (project !== undefined && project !== null && 
        project.Components !== null && project.Components !== undefined && 
        project.Connections !== null && project.Connections !== undefined) {
          let components : ViewComponent[] = [];
          Object.entries(project.Components).forEach(([key, value]) => components.push(value as ViewComponent));
          
          let factory = new ComponentViewFactory();
          let views = components.map(p => factory.createComponentView(p));
          let positioner = new ComponentPositioner(views, project.Connections!);
          positioner.positionComponents();
          this.components$ = of(views);
        }
    }));
  }

  drawRectangles() {
    var canvas = <HTMLCanvasElement>document.getElementById('ourCanvas');
    if (canvas.getContext) {
      var ctx = canvas.getContext('2d');

      var positionX = 50;
      var positionY = 50;

      this.components$.pipe().subscribe((components => {
        components.forEach(component => {
          if (ctx != undefined) {
            ctx.strokeRect(positionX, positionY, 650, 80);

            ctx.font = "30px Arial";
            ctx.fillText(component.getId(), positionX + 50, positionY + 50);

            positionY += 200;
          }
        });
      }));
    }
  }
}