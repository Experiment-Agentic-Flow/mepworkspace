import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';

import { ActivatedRoute, Data, Router } from '@angular/router';

import {
  ProjectFacade,
  Project,
  initializeProject,
  ViewComponent,
} from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { Observable, of, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { DataSet, Edge, Node, Network, Options } from 'vis-network/standalone';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { createChat } from '@n8n/chat';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

export interface CustomNode extends Node {
  componentData?: ViewComponent;
}

@Component({
  selector: 'mep-sld',
  imports: [],
  templateUrl: './sld.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sld.component.scss',
})
export class SldComponent implements OnInit, OnDestroy {
  public projectId: string;
  isLoaded$: Observable<boolean>;
  viewComponents: ViewComponent[];
  project: Project;
  nodes: DataSet<CustomNode>;
  edges: DataSet<Edge>;
  private subscription: Subscription | undefined;

  constructor(
    private projectFacade: ProjectFacade,
    private readonly store: Store<Project>,
    private route: ActivatedRoute,
    private readonly router: Router,
    private readonly authService: ElectricalDomainAuthService
  ) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.isLoaded$ = of(false);
    this.viewComponents = [];
    this.project = {} as Project;
    createChat({
      webhookUrl:
        'https://flows-webhook.stage.trimble-ai.com/agentic/workflows/v1/webhook/3454aca7-d65c-4e05-9ba6-c5e7e819d67e/chat',
      webhookConfig: {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + this.authService.getAccessToken() },
      },
    });
  }
  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

  ngOnInit(): void {
    this.route.params.subscribe((routeParams) => {
      this.isLoaded$ = this.projectFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.initializeProject(this.projectId);
    });
  }

  refresh(): void {
    this.store.dispatch(initializeProject({ projectId: this.projectId }));
  }

  initializeProject(prjId: string): void {
    this.store.dispatch(initializeProject({ projectId: prjId }));

    this.subscription = this.projectFacade.fetchedProject$.pipe().subscribe((project) => {
      if (
        project !== undefined &&
        project !== null &&
        project.components !== null &&
        project.components !== undefined &&
        project.connections !== null &&
        project.connections !== undefined
      ) {
        this.viewComponents = [];
        this.project = project;
        this.drawNetwork(this.router, this.projectId);
      }
    });
  }

  drawNetwork(router: Router, projectId: string): void {
    const schematic = document.getElementById('schematic-network');
    const infoPanel = document.getElementById('info-panel');
    this.nodes = this.getComponentsFromProject();
    this.edges = this.getConnectionsFromProject();

    const options: Options = {
      layout: {
        hierarchical: {
          enabled: true,
          levelSeparation: 150,
          nodeSpacing: 200,
          treeSpacing: 300,
          direction: 'UD',
          sortMethod: 'directed',
        },
      },
      physics: { enabled: false },
      edges: { smooth: { enabled: true, type: 'cubicBezier', forceDirection: 'vertical', roundness: 0.4 } },
    };

    var data = { nodes: this.nodes, edges: this.edges };
    var network = new Network(schematic!, data, options);

    network.on('doubleClick', function (params): void {
      params.event = '[original event]';

      console.log('double click event, get node id: ' + JSON.stringify(params));

      if (params.nodes.length > 0) {
        var nodeId = params.nodes[0];
        var nodeData = data.nodes.get(nodeId) as CustomNode;
        if (nodeData && nodeData.componentData) {
          if (nodeData.componentData.Discriminator === 'Supply') {
            router.navigate(['/supply/' + projectId + '/' + nodeData.componentData.Id]);
          } else if (nodeData.componentData.Discriminator === 'Cable') {
            router.navigate(['/cable/' + projectId + '/' + nodeData.componentData.Id]);
          } else if (nodeData.componentData.Discriminator === 'Load') {
            router.navigate(['/load/' + projectId + '/' + nodeData.componentData.Id]);
          } else if (nodeData.componentData.Discriminator === 'DistributionBoard') {
            router.navigate(['/db/' + projectId + '/' + nodeData.componentData.Id]);
          } else {
            alert('We told you it was NEARLY done!');
          }
        }
      }
    });
  }

  getComponentsFromProject(): DataSet<CustomNode> {
    let nodes = new DataSet<CustomNode>();

    Object.entries(this.project.components).forEach(([key, value]) => {
      nodes.add({
        id: key,
        label: value.Name,
        shape: this.getShapesFromDiscriminator(value.Discriminator!),
        componentData: value,
      });
    });

    return nodes;
  }

  getConnectionsFromProject(): DataSet<Edge> {
    let edges = new DataSet<Edge>();

    this.project.connections?.forEach((connection) => {
      edges.add({ from: connection.component1Id, to: connection.component2Id });
    });

    return edges;
  }

  getShapesFromDiscriminator(discriminator: string): string {
    switch (discriminator.toLowerCase()) {
      case 'supply':
        return 'star';
      case 'busbar':
        return 'ellipse';
      case 'distributionboard':
        return 'box';
      case 'cable':
        return 'dot';
      case 'load':
        return 'triangle';
      default:
        return '';
    }
  }
}
