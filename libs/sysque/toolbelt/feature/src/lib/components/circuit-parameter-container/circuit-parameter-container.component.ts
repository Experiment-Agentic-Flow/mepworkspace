import { Component } from '@angular/core';

@Component({
  selector: 'sysque-circuit-parameter-container',
  templateUrl: './circuit-parameter-container.component.html',
  styleUrls: ['./circuit-parameter-container.component.scss'],
})

export class CircuitParameterContainerComponent {

  menuState: Map<SpecificationStates, boolean> = new Map<SpecificationStates, boolean>();
  showCircuitFilter = false;
  showConduitFilter = false;
  showContainmentFilter = false;
  showPanelCircuitFilter = false;
  projects = ['project1', 'project2', 'project3'];
  menuItems: any[] = [
    { label: 'Add Project', disabled: false }
  ];

  constructor() {
    this.menuState.set(SpecificationStates.Circuits, true);
    this.menuState.set(SpecificationStates.Conduits, false);
    this.menuState.set(SpecificationStates.Containments, false);
    this.menuState.set(SpecificationStates.PanelAndCircuits, false);
    this.onClick(0);
  }

  onClick(targetKey: number) {
    this.menuState.forEach((value, key) => {
      if (key === targetKey) {
        this.menuState.set(key, true);
      } else {
        this.menuState.set(key, false);
      }
    });

    switch (targetKey) {
      case 0:
        this.showCircuitFilter = true;
        this.showConduitFilter = this.showContainmentFilter = this.showPanelCircuitFilter = false;
        break;
      case 1:
        this.showConduitFilter = true;
        this.showContainmentFilter = this.showPanelCircuitFilter = this.showCircuitFilter = false;
        break;
      case 2:
        this.showContainmentFilter = true;
        this.showPanelCircuitFilter = this.showCircuitFilter = this.showConduitFilter = false;
        break;
      case 3:
        this.showPanelCircuitFilter = true;
        this.showCircuitFilter = this.showConduitFilter = this.showContainmentFilter = false;
        break;
    }
  }

  handleContextMenuItem($event: any) {
    console.log($event);
  }
}

export enum SpecificationStates {
  Circuits = 0,
  Conduits = 1,
  Containments = 2,
  PanelAndCircuits = 3
}

export class Customer {
  ID: number;

  CompanyName: string;

  Address: string;

  City: string;

  State: string;

  Zipcode: number;

  Phone: string;

  Fax: string;
}