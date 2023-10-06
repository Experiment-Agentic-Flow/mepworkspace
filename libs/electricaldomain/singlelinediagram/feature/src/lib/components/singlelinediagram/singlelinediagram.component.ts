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
    this.viewComponents = [];
  }

  public projectId: string;
  isLoaded$: Observable<boolean>;
  components$: Observable<IComponentView[]>;
  viewComponents: ViewComponent[];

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
          this.viewComponents = [];
          Object.entries(project.Components).forEach(([key, value]) => this.viewComponents.push(value as ViewComponent));
          
          let factory = new ComponentViewFactory();
          let views = this.viewComponents.map(p => factory.createComponentView(p));
          let positioner = new ComponentPositioner(views, project.Connections!);
          positioner.positionComponents();
          this.components$ = of(views);
          this.draw(views);
        }
    }));
  }

  draw(comps: IComponentView[]) {
    var canvas = <HTMLCanvasElement>document.getElementById('ourCanvas');
    if (canvas.getContext) {
      var ctx = canvas.getContext('2d');

      comps.forEach(component => {
        if (ctx != undefined) {
          component.draw(ctx);
        }
      });

      var component = this;
      // Listen for mouse clicks
      canvas.addEventListener('click', function (event) {
        if (ctx != undefined) {
          if(event.pageX < 600) {
            if(component.viewComponents.length > 0){
              component.navigateTo(component.viewComponents[0])
            }
            else{
              alert('clicked on the FIRST half of the canvas width');
            }
          }
          else{
            if(component.viewComponents.length > 1){
              component.navigateTo(component.viewComponents[1])
            }
            else{
              alert('clicked on the SECOND half of the canvas width');
            }
          }
        }
      });
    }
  }

  navigateTo(component: ViewComponent): void{
    if (component.Discriminator === "Supply"){
      this.router.navigate(['/supply/' + this.projectId + '/' + component.Id]);
    }
    else if (component.Discriminator === "Cable"){
      this.router.navigate(['/cable/' + this.projectId + '/' + component.Id]);
    }
  }
}