import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { SubContractorGroup } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-subgroup',
  templateUrl: './subgroup.component.html',
  styleUrls: ['./subgroup.component.scss']
})
export class SubgroupComponent implements OnInit {
  @Input() subGroup: SubContractorGroup;
  @Input() isEditing: boolean;
  @Input() index: number;


  @Output() beginEdit = new EventEmitter<SubContractorGroup>(); 
  @Output() acceptEdit = new EventEmitter<SubContractorGroup>();
  @Output() deleteSubGroup = new EventEmitter<string>();

  constructor() { }

  ngOnInit() {

  }

 

}
