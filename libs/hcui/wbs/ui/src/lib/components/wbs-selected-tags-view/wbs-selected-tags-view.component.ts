import { Component, Input, OnInit } from '@angular/core';
import { WbsNodeTreeInfo } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-wbs-selected-tags-view',
  templateUrl: './wbs-selected-tags-view.component.html',
  styleUrls: ['./wbs-selected-tags-view.component.scss'],
})
export class WbsSelectedTagsViewComponent implements OnInit {
  @Input() items: WbsNodeTreeInfo;

  constructor() {}

  ngOnInit(): void {}
}
