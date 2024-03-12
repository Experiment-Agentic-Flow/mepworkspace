import { Component, OnInit } from '@angular/core';
import { ProjectFacade, Project, initializeProject, deleteComponent, ViewComponent, addComponent, requestCalculate, initializeProjectCalculation, ComponentCalculationDictionary, IComponentCalculationDictionary } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { BehaviorSubject, Observable, of, Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
@Component({
  selector: 'mep-projectsummary',
  templateUrl: './projectsummary.component.html',
  styleUrls: ['./projectsummary.component.scss'],
})
export class ProjectSummaryComponent implements OnInit {
  constructor(private projectFacade: ProjectFacade,private readonly store: Store<Project>,
    private route: ActivatedRoute, private readonly router: Router) {
    this.projectId = route.snapshot.paramMap.get('projectId') ?? '';
    this.projectName$ = of('');
    this.projectRegulation$ = of('');
    this.isLoaded$ = of(false);
    this.isRefreshed$ = of(false);
    this.components$ = new BehaviorSubject(<ViewComponent[]>[]);
    this.componentCalculations$ = new BehaviorSubject(new ComponentCalculationDictionary);
  }

  public projectId: string;
  isLoaded$: Observable<boolean>;
  isRefreshed$: Observable<boolean>;
  components$: BehaviorSubject<ViewComponent[]>;
  componentCalculations$: BehaviorSubject<IComponentCalculationDictionary>;
  projectName$: Observable<string>;
  projectRegulation$: Observable<string>;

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
    this.store.dispatch(initializeProjectCalculation({projectId: prjId}))
    this.projectFacade.fetchedComponents$.pipe().subscribe((components => {
      if(components !== null && components !== undefined){
        this.components$.next(components);
      }
    }));
    this.projectFacade.fetchedProject$.pipe().subscribe((project => {
      if(project !== null && project !== undefined){
        this.projectName$ = of(project.Name ?? '');
        this.projectRegulation$ = of(Regulation[project.Regulation!]);
      }
    }));
    this.projectFacade.fetchedComponentCalculations$.pipe().subscribe((calcs => {
      if (calcs !== null && calcs !== undefined){
        this.componentCalculations$.next(calcs);
      }
    }))
  }

  navigateTo(component: ViewComponent): void{
    if (component.Discriminator === "Supply"){
      this.router.navigate(['/supply/' + this.projectId + '/' + component.Id]);
    }
    else if (component.Discriminator === "Cable"){
      this.router.navigate(['/cable/' + this.projectId + '/' + component.Id]);
    }
    else if (component.Discriminator === "Load"){
      this.router.navigate(['/load/' + this.projectId + '/' + component.Id]);
    }
    else if (component.Discriminator === "DistributionBoard"){
      this.router.navigate(['/db/' + this.projectId + '/' + component.Id]);
    }
  }

  refresh(): void{
    this.store.dispatch(initializeProject({projectId: this.projectId}));
    this.store.dispatch(initializeProjectCalculation({projectId: this.projectId}));
  }

  requestCalculation(): void{
    const networkIds = <string[]>[];
    this.components$.getValue().forEach(p => networkIds.push());
    this.store.dispatch(requestCalculate({projectId: this.projectId, networkIds: networkIds}))
  }

  delete(component: ViewComponent): void{
    if (component.Id != null){
      this.store.dispatch(deleteComponent({projectId: this.projectId, componentId: component.Id}));
    }
  }

  seeCalcs(component: ViewComponent): void{
    const compCalcs = this.componentCalculations$.getValue();
    if (component.Id != null && compCalcs[component.Id] !== undefined){
      alert(JSON.stringify(compCalcs[component.Id]));
    }
  }

  add(type: string): void{
    this.store.dispatch(addComponent({projectId: this.projectId, componentType: type}));
  }
}
