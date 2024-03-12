//TODO UI-UX THIS IS NOT USED NOW, WILL BE DELETED UNTIL RELEASE IF NOT USED UNTIL THEN

import { Component } from '@angular/core';
import { Conduit } from '../../../models/conduit-info';

@Component({
  selector: 'sysque-conduit-filter',
  templateUrl: './conduit-filter.component.html',
  styleUrls: ['./conduit-filter.component.scss'],
})
export class ConduitFilterComponent {
  conduits = ['conduit1', 'conduit2', 'conduit3'];
  circuits = ['circuit1', 'circuit2', 'circuit3'];
  circuitName: string = '';
  conduitName: string = '';
  conduitTxtFrom: string = '';
  conduitTxtTo: string = '';
  isDisabled: boolean = true;

  conduitsList: Conduit[] = [
    {conduitFrom: '1',conduitTo: '4', circuitName: 'circuit1' },
    { conduitFrom: '2', conduitTo: '5', circuitName: 'circuit2' },
    { conduitFrom: '3', conduitTo: '6', circuitName: 'circuit3' },
    { conduitFrom: '5', conduitTo: '7', circuitName: 'circuit4' },
  ];

  onConduitValueChanged(e: any) {
    this.conduitName = e.value;
  }

  onCircuitValueChanged(e: any) {
    this.circuitName = e.value;
  }

  onAddConduit(e: any) {
    console.log(e);
  }

  onFocusFromOutEvent(e: any) {
    this.conduitTxtFrom = e.target.value;
  }

  onFocusToOutEvent(e: any) {
    this.conduitTxtTo = e.target.value;
  }

  saveConduit(e: any) {
    this.conduitsList.push({
      conduitFrom: this.conduitTxtFrom,
      conduitTo: this.conduitTxtTo,
      circuitName: this.circuitName,
    });
  }
}