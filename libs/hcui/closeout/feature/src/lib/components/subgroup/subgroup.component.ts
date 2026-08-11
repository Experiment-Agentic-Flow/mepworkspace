import { Component, OnInit, Input, Output, EventEmitter, ChangeDetectionStrategy } from '@angular/core';
import { SubContractorGroup } from '@hcworkspace/hcui/closeout/data-access';

@Component({
  selector: 'mep-subgroup',
  templateUrl: './subgroup.component.html',
  styleUrls: ['./subgroup.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SubgroupComponent implements OnInit {
  @Input() subGroup: SubContractorGroup;
  @Input() isEditing: boolean;
  @Input() index: number;

  @Output() beginEdit = new EventEmitter<SubContractorGroup>();
  @Output() acceptEdit = new EventEmitter<SubContractorGroup>();
  @Output() deleteSubGroup = new EventEmitter<string>();

  constructor() {}

  ngOnInit() {}
}
