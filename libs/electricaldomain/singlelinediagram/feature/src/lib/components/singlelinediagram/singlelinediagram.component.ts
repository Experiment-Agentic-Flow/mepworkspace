import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  ProjectFacade,
  Project,
  initializeProject,
  ViewComponent,
} from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { ComponentViewFactory } from '../../positioner/ComponentViewFactory';
import { IComponentView } from '../../positioner/IComponentView';
import { ComponentPositioner } from '../../positioner/componentpositioner';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { createChat } from '@n8n/chat';

@Component({
  selector: 'hcworkspace-singlelinediagram',
  templateUrl: './singlelinediagram.component.html',
  styleUrls: ['./singlelinediagram.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SingleLineDiagramComponent implements OnInit {
  constructor(
    private projectFacade: ProjectFacade,
    private readonly store: Store<Project>,
    private route: ActivatedRoute,
    private readonly router: Router,
    private readonly authService: ElectricalDomainAuthService
  ) {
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
    this.route.params.subscribe((routeParams) => {
      this.isLoaded$ = this.projectFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.initializeProject(this.projectId);
      createChat({
        webhookUrl:
          'https://flows-webhook.stage.trimble-ai.com/agentic/workflows/v1/webhook/3454aca7-d65c-4e05-9ba6-c5e7e819d67e/chat',
        webhookConfig: {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + this.authService.getAccessToken() },
        },
      });
    });
  }

  refresh(): void {
    this.store.dispatch(initializeProject({ projectId: this.projectId }));
  }

  initializeProject(prjId: string): void {
    this.store.dispatch(initializeProject({ projectId: prjId }));

    this.projectFacade.fetchedProject$.pipe().subscribe((project) => {
      if (
        project !== undefined &&
        project !== null &&
        project.components !== null &&
        project.components !== undefined &&
        project.connections !== null &&
        project.connections !== undefined
      ) {
        this.viewComponents = [];
        Object.entries(project.components).forEach(([key, value]) => this.viewComponents.push(value as ViewComponent));

        let factory = new ComponentViewFactory();
        let views = this.viewComponents.map((p) => factory.createComponentView(p));
        let positioner = new ComponentPositioner(views, project.connections!);
        positioner.positionComponents();
        this.components$ = of(views);
        this.draw(views);
      }
    });
  }
  public canvasclick(event: any) {
    var rect = event.target.getBoundingClientRect();
    var x = event.clientX - rect.left; //x position within the element.
    var y = event.clientY - rect.top; //y position within the element.
    let sld = this;
    this.components$.pipe().subscribe((comps) => {
      var canvas = <HTMLCanvasElement>document.getElementById('ourCanvas');
      var ctx = canvas.getContext('2d');
      let currentLineWidth = ctx!.lineWidth;
      ctx!.lineWidth = 30;
      comps.forEach((p) => {
        if (p.isHit(ctx!, x, y)) {
          sld.navigateTo(p.getComponent());
        }
      });

      ctx!.lineWidth = currentLineWidth;
    });
  }

  draw(comps: IComponentView[]) {
    var canvas = <HTMLCanvasElement>document.getElementById('ourCanvas');

    if (canvas !== null && canvas.getContext) {
      var ctx = canvas.getContext('2d');

      comps.forEach((component) => {
        if (ctx != undefined) {
          component.draw(ctx);
        }
      });
    }
  }

  navigateTo(component: ViewComponent): void {
    if (component.Discriminator === 'Supply') {
      this.router.navigate(['/supply/' + this.projectId + '/' + component.Id]);
    } else if (component.Discriminator === 'Cable') {
      this.router.navigate(['/cable/' + this.projectId + '/' + component.Id]);
    } else if (component.Discriminator === 'Load') {
      this.router.navigate(['/load/' + this.projectId + '/' + component.Id]);
    } else if (component.Discriminator === 'DistributionBoard') {
      this.router.navigate(['/db/' + this.projectId + '/' + component.Id]);
    } else {
      alert('We told you it was NEARLY done!');
    }
  }
}
