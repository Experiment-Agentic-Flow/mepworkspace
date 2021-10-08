import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { WbsNodeExtended } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-wbs-selected-tags-view',
  templateUrl: './wbs-selected-tags-view.component.html',
  styleUrls: ['./wbs-selected-tags-view.component.scss'],
})
export class WbsSelectedTagsViewComponent implements OnInit {
  @Input() items: WbsNodeExtended[];
  @Output() itemRemoved = new EventEmitter<WbsNodeExtended>();

  constructor() {}

  ngOnInit(): void {}

  onTagRemoval(removedTag: WbsNodeExtended) {
    this.itemRemoved.emit(removedTag);
  }
}
