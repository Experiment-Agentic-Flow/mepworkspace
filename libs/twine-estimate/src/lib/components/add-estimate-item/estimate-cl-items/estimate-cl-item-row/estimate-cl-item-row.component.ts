import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { LibraryDataVM } from '../../../../../../../../apps/twineui/src/app/viewModel/librarydata';
import { ItemDto } from 'apps/twineui/src/app/dto/item';
import { Key } from 'wijmo/wijmo';

@Component({
  selector: 'hcworkspace-estimate-cl-item-row',
  templateUrl: './estimate-cl-item-row.component.html',
  styleUrls: ['./estimate-cl-item-row.component.scss']
})
export class EstimateClItemRowComponent implements OnInit {
  @Input() item: ItemDto;

  constructor() { }

  ngOnInit() { }
}
