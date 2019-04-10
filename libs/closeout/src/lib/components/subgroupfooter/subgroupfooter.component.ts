import { Component, OnInit, Input } from '@angular/core';
import { SubContractorGroup } from '@hcworkspace/persist';

@Component({
  selector: 'mep-subgroupfooter',
  templateUrl: './subgroupfooter.component.html',
  styleUrls: ['./subgroupfooter.component.scss']
})
export class SubgroupfooterComponent implements OnInit {
 @Input() subContractorGroup: SubContractorGroup
  constructor() { }

  ngOnInit() {
  }

}
