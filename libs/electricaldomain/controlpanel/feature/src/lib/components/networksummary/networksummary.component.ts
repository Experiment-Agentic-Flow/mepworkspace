import { Component, OnInit, Input } from '@angular/core';
import { NetworkSummary } from '../projectsummary/projectsummary.component';
import { Router } from '@angular/router';
import { Connection, Project, ViewComponent, createConnection, deleteComponent, deleteConnection } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { Store } from '@ngrx/store';
// import { ProjectNetwork } from 'libs/electricaldomain/controlpanel/data-access/src/lib/models/project.models';

@Component({
  selector: 'mep-networksummary',
  templateUrl: './networksummary.component.html',
  styleUrls: ['./networksummary.component.scss'],
})
export class NetworkSummaryComponent implements OnInit {
  @Input()
  network?: NetworkSummary;
  @Input()
  projectId?: string;

  visibleCalculationRowIndex?: number;
  visibleConnectionRowIndex?: number;

  constructor(private readonly router: Router, private readonly store: Store<Project>){}

  ngOnInit(): void {  }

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

  editLink(component: ViewComponent): string{
    if (component.Discriminator === "Supply"){
      return '/supply/' + this.projectId + '/' + component.Id;
    }
    else if (component.Discriminator === "Cable"){
      return '/cable/' + this.projectId + '/' + component.Id;
    }
    else if (component.Discriminator === "Load"){
      return '/load/' + this.projectId + '/' + component.Id;
    }    
    else if (component.Discriminator === "DistributionBoard"){      
      return '/db/' + this.projectId + '/' + component.Id;
    }
    return "";
  }

  delete(component: ViewComponent): void{
    if (component.Id != null){
      this.store.dispatch(deleteComponent({projectId: this.projectId!, componentId: component.Id}));
    }
  }

  seeCalcs(component: ViewComponent): void{
    const compCalcs = this.network?.NetworkCalculation?.ComponentCalculations;

     if (component.Id != null && compCalcs !== undefined && compCalcs[component.Id] !== undefined){
       alert(JSON.stringify(compCalcs[component.Id]));
     }
     else{
      alert("no calcs available");
     }
  }

  calcsText(component: ViewComponent): string{
    const compCalcs = this.network?.NetworkCalculation?.ComponentCalculations;

     if (component.Id != null && compCalcs !== undefined && compCalcs[component.Id] !== undefined){
       return JSON.stringify(compCalcs[component.Id], null, 4);
     }
     else{
      return "no calcs available";
     }
  }

  connections(component: ViewComponent): Connection[]{
    return this.network?.getConnections(component)!;
  }

  addConnection(component1Id: string, component1ConnectorId: string, component2Id: string, component2ConnectorId: string){
    this.store.dispatch(createConnection({
        projectId: this.projectId!,
        component1Id: component1Id,
        component1ConnectorId: component1ConnectorId,
        component2Id: component2Id,
        component2ConnectorId: component2ConnectorId
      }));
  }

  deleteConnection(component1Id: string, component1ConnectorId: string, component2Id: string, component2ConnectorId: string){
    this.store.dispatch(deleteConnection({
        projectId: this.projectId!,
        component1Id: component1Id,
        component1ConnectorId: component1ConnectorId,
        component2Id: component2Id,
        component2ConnectorId: component2ConnectorId
      }));
  }
}
