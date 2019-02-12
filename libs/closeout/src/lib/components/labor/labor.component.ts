import { Component, OnInit, Input } from '@angular/core';
import { CloseoutFacade } from '@hcworkspace/persist';

@Component({
  selector: 'mep-labor',
  templateUrl: './labor.component.html',
  styleUrls: ['./labor.component.css']
})
export class LaborComponent implements OnInit {

 @Input() laborTotals: any;

  constructor() { }

  ngOnInit() {
    const test = this.laborTotals;
  }

}
