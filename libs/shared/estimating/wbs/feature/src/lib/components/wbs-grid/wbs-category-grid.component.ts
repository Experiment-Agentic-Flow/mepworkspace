import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MEPGridOptions, SharedUserInterfaceMepGridModule } from '@hcworkspace/shared/user-interface/mep-grid';

@Component({
  selector: 'mep-wbs-category-grid',
  templateUrl: './wbs-category-grid.component.html',
  styleUrls: ['./wbs-category-grid.component.scss'],
  standalone: true,
  imports: [CommonModule, SharedUserInterfaceMepGridModule],
})
export class WbsCategoryGridComponent implements OnInit {
  @Input() gridOptions: MEPGridOptions;

  constructor() {}

  ngOnInit() {}
}
