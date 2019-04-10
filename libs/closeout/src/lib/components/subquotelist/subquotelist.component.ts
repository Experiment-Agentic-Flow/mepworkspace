import { Component, OnInit, Input } from '@angular/core';
import { SubContractor } from '@hcworkspace/persist';

@Component({
  selector: 'mep-subquotelist',
  templateUrl: './subquotelist.component.html',
  styleUrls: ['./subquotelist.component.scss']
})
export class SubquotelistComponent implements OnInit {
  @Input() subContractors: SubContractor[];
  constructor() { }

  ngOnInit() {
  }

}
