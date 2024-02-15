import { Component } from '@angular/core';
import { Conduit, Customer } from '../circuit-parameter-container.component';

@Component({
  selector: 'sysque-conduit-filter',
  templateUrl: './conduit-filter.component.html',
  styleUrls: ['./conduit-filter.component.scss'],
})
export class ConduitFilterComponent {
  conduits = ['conduit1', 'conduit2', 'conduit3'];
  circuits = ['circuit1', 'circuit2', 'circuit3'];
  circuitName: string = '';
  ConduitName: string = '';
  conduittxtFrom: string = '';
  conduittxtTo: string = '';
  isDisabled: boolean = true;

  conduitsList: Conduit[] = [
    {
      
      ConduitFrom: "1",
      ConduitTo: "4",
      CircuitName: 'circuit1',
    },
    { ConduitFrom: "2", ConduitTo: "5", CircuitName: 'circuit2' },
    {  ConduitFrom: "3", ConduitTo: "6", CircuitName: 'circuit3' },
    { ConduitFrom: "5", ConduitTo: "7", CircuitName: 'circuit4' },
  ];

  onConduitValueChanged(e: any) {
    this.ConduitName = e.value;
  }

  onCircuitValueChanged(e: any) {
    this.circuitName = e.value;
  }

  onAddConduit(e: any) {
    console.log(e);
  }
  onFocusFromOutEvent(e: any) {
    this.conduittxtFrom = e.target.value;
  }
  onFocusToOutEvent(e: any) {
    this.conduittxtTo = e.target.value;
  }
  saveConduit(e: any) {
    this.conduitsList.push({
      ConduitFrom: this.conduittxtFrom,
      ConduitTo: this.conduittxtTo,
      CircuitName: this.circuitName,
    });
  }
}
