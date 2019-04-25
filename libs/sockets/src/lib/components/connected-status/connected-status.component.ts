import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-connected-status',
  templateUrl: './connected-status.component.html',
  styleUrls: ['./connected-status.component.scss']
})
export class ConnectedStatusComponent implements OnInit {

  @Input() status: any;

  constructor() { }

  ngOnInit() {
  }

}
