import { Component, NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

@Component({
  selector: 'sysque-containment-filter',
  templateUrl: './containment-filter.component.html',
  styleUrls: ['./containment-filter.component.scss'],  
})
export class ContainmentFilterComponent {
  
    conduits = ['conduit1', 'conduit2', 'conduit3'];
    circuits = ['circuit1', 'circuit2', 'circuit3'];
  
    onConduitValueChanged(e: any) {
      console.log(e);
    }
  
    onCircuitValueChanged(e: any) {
      console.log(e);
    }
  }