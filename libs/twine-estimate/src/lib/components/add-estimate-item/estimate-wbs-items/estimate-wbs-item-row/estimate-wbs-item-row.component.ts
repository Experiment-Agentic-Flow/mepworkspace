import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-estimate-wbs-item-row',
  templateUrl: './estimate-wbs-item-row.component.html',
  styleUrls: ['./estimate-wbs-item-row.component.scss']
})
export class EstimateWbsItemRowComponent implements OnInit {

  @Input() estimateWbses;

  constructor() { }

  ngOnInit() {
  }

}
