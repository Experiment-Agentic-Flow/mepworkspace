import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Data, Router } from '@angular/router';

import { ProjectFacade, Project, initializeProject, ViewComponent } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { Observable, of } from 'rxjs';
import { Store } from '@ngrx/store';
import { DataSet, Edge, Node, Network, Options } from 'vis-network/standalone';
import { ElectricalDomainAuthService } from 'libs/electricaldomain/common/data-access/src/lib/auth.services';
import { createChat } from '@n8n/chat';

@Component({
  selector: 'mep-sld',
  imports: [CommonModule],
  templateUrl: './sld.component.html',
  styleUrl: './sld.component.scss',
})
export class SldComponent implements OnInit {

  public projectId: string;
  isLoaded$: Observable<boolean>;
  // components$: Observable<IComponentView[]>;
  viewComponents: ViewComponent[];
  project: Project;

  constructor(private projectFacade: ProjectFacade,private readonly store: Store<Project>,
    private route: ActivatedRoute, private readonly router: Router, private readonly authService: ElectricalDomainAuthService) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.isLoaded$ = of(false);
    // this.components$ = of([]);
    this.viewComponents = [];
    this.project = {} as Project;
      createChat({
		    webhookUrl: 'https://flows-webhook.stage.trimble-ai.com/agentic/workflows/v1/webhook/afacb55d-a508-4d18-b8f0-8cb7fb8fea6e/chat',
		    webhookConfig: {
		      method: 'POST',
		        headers: {"Authorization": "Bearer " + this.authService.getAccessToken()}
	      }
      });

  }


  ngOnInit(): void {
    this.route.params.subscribe(routeParams => {
      this.isLoaded$ = this.projectFacade.isLoaded$;
      this.projectId = routeParams['projectId'];
      this.initializeProject(this.projectId);
    });
  }

  refresh(): void{
    this.store.dispatch(initializeProject({projectId: this.projectId}));
  }

  initializeProject(prjId: string): void {
    this.store.dispatch(initializeProject({projectId: prjId}));

    this.projectFacade.fetchedProject$.pipe().subscribe((project => {
      if (project !== undefined && project !== null && 
        project.components !== null && project.components !== undefined && 
        project.connections !== null && project.connections !== undefined) {
          this.viewComponents = [];
          Object.entries(project.components).forEach(([key, value]) => this.viewComponents.push(value as ViewComponent));
          this.project = project;
          this.drawNetwork();
        }
    }));


    
  }

  drawNetwork(): void {
    const schematic = document.getElementById('schematic-network');
    const infoPanel = document.getElementById('info-panel');
    // const nodes = new DataSet<Node>([
    //   { id: 1, label: 'Node 1' },
    //   { id: 2, label: 'Node 2' },
    //   { id: 3, label: 'Node 3' },
    //   { id: 4, label: 'Node 4' },
    // ]);

    const nodes = this.getComponentsFromProject();

    const edges = this.getConnectionsFromProject();

  const options : Options = { layout : {
      hierarchical: {
        enabled: true,
        levelSeparation: 150,
        nodeSpacing: 200,
        treeSpacing: 300,
        direction: 'UD',
        sortMethod: 'directed'
      },
    
    physics : { enabled: false },
    edges : { smooth: { type: 'cubicBezier', forceDirection: 'vertical', roundness: 0.4 } } } };  

    var data = { nodes: nodes, edges: edges };
    var network = new Network(schematic!, data, options);
  }

  // drawNetwork() {{
  //   const container = document.getElementById('schematic-network');
  //   const infoPanel : HTMLElement = document.getElementById('info-panel');

  //   if (!container || !infoPanel) {{
  //       console.error('Container or info panel element not found');
  //       return;
  //   }

  //   const initialInfoText = infoPanel.innerHTML;
  
  //   const options = {{
  //       layout: {{ 
  //           hierarchical: {{ 
  //               enabled: true, 
  //               levelSeparation: {VERTICAL_SPACING},
  //               nodeSpacing: 150,
  //               treeSpacing: 200,
  //               direction: 'UD', 
  //               sortMethod: 'directed'
  //           }}
  //       }},
  //       physics: {{ enabled: false }},
  //       edges: {{ smooth: {{ type: 'cubicBezier', forceDirection: 'vertical', roundness: 0.4 }}}}
  //   }};
  
  //   const network = new vis.Network(container, graphData, options);
  
  //   network.on("selectNode", function (params) {{
  //       const nodeId = params.nodes[0];
  //       const nodeData = graphData.nodes.find(n => n.id === nodeId);
  //       if (nodeData && nodeData.detailsHtml) {{
  //           infoPanel.innerHTML = nodeData.detailsHtml;
  //       }}
  //   }});
  
  //   network.on("deselectNode", function (params) {{
  //       infoPanel.innerHTML = initialInfoText;
  //   }});
  // }}

 getComponentsFromProject() : DataSet<Node> {
    let nodes = new DataSet<Node>();

    Object.entries(this.project.components).forEach(([key, value]) => {
      nodes.add({id: key, 
                label: value.Name, 
                shape: this.getShapesFromDiscriminator(value.Discriminator!),
              });
    });

    return nodes;
    
      
    }

    getConnectionsFromProject() : DataSet<Edge> {
      let edges = new DataSet<Edge>();

      this.project.connections?.forEach(connection => {
        edges.add({from: connection.component1Id, to: connection.component2Id});
      });

      return edges;
    }

    getShapesFromDiscriminator(discriminator: string) : string {
      switch(discriminator.toLowerCase()){ 
        
        case 'supply': return 'star';
        case 'busbar': return 'ellipse';
        case 'distributionboard': return 'box';
        case 'cable': return 'dot';
        case 'Load': return 'triangle';
        default: return '';
      }
    }
  
}


