import { Component } from '@angular/core';

@Component({
  selector: 'sysque-conduit-filter',
  templateUrl: './conduit-filter.component.html',
  styleUrls: ['./conduit-filter.component.scss'],
})
export class ConduitFilterComponent {

  conduits = ['conduit1', 'conduit2', 'conduit3'];
  circuits = ['circuit1', 'circuit2', 'circuit3'];

  onConduitValueChanged(e: any) {
    console.log(e);
  }

  onCircuitValueChanged(e: any) {
    console.log(e);
  }

  onAddConduit(e: any) {
    console.log(e);
  }
}