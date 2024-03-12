import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-tags-grid',
  templateUrl: './wbs-tags-grid.component.html',
  styleUrls: ['./wbs-tags-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsTagsGridComponent implements OnInit {
  @Input() gridOptions: MEPGridOptions;

  constructor() {}

  ngOnInit() {}
}
