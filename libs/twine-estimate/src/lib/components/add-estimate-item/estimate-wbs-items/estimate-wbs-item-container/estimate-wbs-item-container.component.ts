import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'hcworkspace-estimate-wbs-item-container',
  templateUrl: './estimate-wbs-item-container.component.html',
  styleUrls: ['./estimate-wbs-item-container.component.scss']
})
export class EstimateWbsItemContainerComponent implements OnInit {

  estimateWbses;

  constructor() { }

  ngOnInit() {
  }

}
