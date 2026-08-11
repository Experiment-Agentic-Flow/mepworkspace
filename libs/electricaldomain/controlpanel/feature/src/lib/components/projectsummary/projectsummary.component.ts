import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  ProjectFacade,
  Project,
  ViewComponent,
  Connection,
  INetworkCalculationDictionary,
  NetworkCalculationDictionary,
  NetworkCalculation,
} from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Observable, of, Subscription } from 'rxjs';
import { Store } from '@ngrx/store';
import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
import * as ProjectActions from 'libs/electricaldomain/controlpanel/data-access/src/lib/+state/project.actions';

@Component({
  selector: 'mep-projectsummary',
  templateUrl: './projectsummary.component.html',
  styleUrls: ['./projectsummary.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class ProjectSummaryComponent implements OnInit, OnDestroy {
  constructor(
    private projectFacade: ProjectFacade,
    private readonly store: Store<Project>,
    private route: ActivatedRoute,
    private readonly router: Router
  ) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.projectName$ = of('');
    this.projectRegulation$ = of('');
    this.isLoaded$ = of(false);
    this.isRefreshed$ = of(false);
    this.components$ = new BehaviorSubject(<ViewComponent[]>[]);
    this.connections$ = new BehaviorSubject(<Connection[]>[]);
    this.networkCalculations$ = new BehaviorSubject(new NetworkCalculationDictionary());
    this.networks$ = of([]);
  }
  ngOnDestroy(): void {
    this.fetchedProjectSubscription?.unsubscribe();
    this.fetchedNetworkCalculationSubscription?.unsubscribe();
  }

  public projectId: string;
  isLoaded$: Observable<boolean>;
  isRefreshed$: Observable<boolean>;
  components$: BehaviorSubject<ViewComponent[]>;
  connections$: BehaviorSubject<Connection[]>;
  networkCalculations$: BehaviorSubject<INetworkCalculationDictionary>;
  projectName$: Observable<string>;
  projectRegulation$: Observable<string>;
  networks$: Observable<NetworkSummary[]>;
  fetchedProjectSubscription: Subscription | undefined;
  fetchedNetworkCalculationSubscription: Subscription | undefined;
  errorMessage = this.projectFacade.errorMessage;

  ngOnInit(): void {
    this.route.params.subscribe((routeParams) => {
      this.isLoaded$ = this.projectFacade.isLoaded$;
      this.isRefreshed$ = this.projectFacade.isRefreshed$;
      this.projectId = routeParams['projectId'];
      this.initializeProject(this.projectId);
    });
  }

  initializeProject(prjId: string): void {
    this.store.dispatch(ProjectActions.initializeProject({ projectId: prjId }));
    this.fetchedProjectSubscription = this.projectFacade.fetchedProject$.pipe().subscribe((project) => {
      if (project !== null && project !== undefined) {
        this.projectName$ = of(project.name ?? '');
        this.projectRegulation$ = of(Regulation[project.regulation!]);

        const components: ViewComponent[] = [];
        var connections: Connection[] = [];
        if (project !== undefined) {
          Object.entries(project.components).forEach(([key, value]) => components.push(value as ViewComponent));
          connections = project.connections ?? [];
        }
        this.components$.next(components);
        this.connections$.next(connections);
        this.initializeNetworks();
      }
    });
    this.fetchedNetworkCalculationSubscription = this.projectFacade.fetchedNetworkCalculations$
      .pipe()
      .subscribe((calcs) => {
        if (calcs !== null && calcs !== undefined) {
          this.networkCalculations$.next(calcs);
          this.initializeNetworks();
        }
      });
  }

  initializeNetworks() {
    this.networks$ = of(
      NetworkSummary.initializeNetworks(
        this.components$.getValue(),
        this.connections$.getValue(),
        this.networkCalculations$.getValue()
      )
    );
  }

  getProject(): void {
    this.store.dispatch(ProjectActions.initializeProject({ projectId: this.projectId }));
  }

  requestCalculate(): void {
    const networkIds = <string[]>[];
    this.components$.getValue().forEach((p) => networkIds.push());
    this.store.dispatch(ProjectActions.requestCalculate({ projectId: this.projectId, networkIds: networkIds }));
  }

  getCalculations(): void {
    this.store.dispatch(ProjectActions.initializeProjectCalculation({ projectId: this.projectId }));
  }

  add(type: string): void {
    this.store.dispatch(ProjectActions.addComponent({ projectId: this.projectId, componentType: type }));
  }

  navigateToBulkEdit(entityDiscriminator: string): void {
    this.router.navigate(['/bulkedit', this.projectId, entityDiscriminator]);
  }
}

export class NetworkSummary {
  Components: ViewComponent[] = [];
  Connections: Connection[] = [];
  NetworkCalculation?: NetworkCalculation;
  private componentIds: Set<string> = new Set<string>();

  hasComponent(id: string): boolean {
    return this.componentIds.has(id);
  }

  addComponent(component: ViewComponent): void {
    this.componentIds.add(component.Id!);
    this.Components.push(component);
  }

  addConnection(connection: Connection): void {
    this.Connections.push(connection);
  }

  appendNetwork(network: NetworkSummary): void {
    network.Components.forEach((p) => this.addComponent(p));
    network.Connections.forEach((p) => this.addConnection(p));
  }

  getConnections(component: ViewComponent): Connection[] {
    var componentId = component.Id!;
    var connections: Connection[] = [];
    for (let connection of this.Connections) {
      if (connection.component1Id === componentId || connection.component2Id === componentId) {
        connections.push(connection);
      }
    }
    return connections;
  }

  static initializeNetworks(
    components: ViewComponent[],
    connections: Connection[],
    networkCalculations: INetworkCalculationDictionary
  ): NetworkSummary[] {
    let result: NetworkSummary[] = [];

    let componentDictionary = Object.assign({}, ...components.map((x) => ({ [x.Id!]: x })));

    connections.forEach((connection) => {
      let component1 = componentDictionary[connection.component1Id] as ViewComponent;
      let component2 = componentDictionary[connection.component2Id] as ViewComponent;

      if (component1 === undefined || component2 === undefined) {
        return;
      }

      let network1 = NetworkSummary.findContainingNetwork(result, component1.Id!);
      let network2 = NetworkSummary.findContainingNetwork(result, component2.Id!);

      if (network1 === undefined && network2 === undefined) {
        let network = new NetworkSummary();
        network.addComponent(component1);
        network.addComponent(component2);
        network.addConnection(connection);
        result.push(network);
      } else if (network1 !== undefined && network2 === undefined) {
        network1.addComponent(component2);
        network1.addConnection(connection);
      } else if (network1 === undefined && network2 !== undefined) {
        network2.addComponent(component1);
        network2.addConnection(connection);
      } else if (network1 !== undefined && network2 !== undefined) {
        network1.appendNetwork(network2);
        network1.addConnection(connection);
        let i = result.indexOf(network2);
        result.splice(i, 1);
      }
    });

    components.forEach((component) => {
      if (NetworkSummary.findContainingNetwork(result, component.Id!) === undefined) {
        let network = new NetworkSummary();
        network.addComponent(component);
        result.push(network);
      }
    });

    for (let network of result) {
      for (let component of network.Components) {
        if (networkCalculations[component.Id!] !== undefined) {
          network.NetworkCalculation = networkCalculations[component.Id!];
          break;
        }
      }
    }

    return result.sort((item1, item2) => item2.Components.length - item1.Components.length);
  }

  private static findContainingNetwork(networks: NetworkSummary[], componentId: string): NetworkSummary | undefined {
    for (let i = 0; i < networks.length; i++) {
      if (networks[i].hasComponent(componentId)) {
        return networks[i];
      }
    }

    return undefined;
  }
}
