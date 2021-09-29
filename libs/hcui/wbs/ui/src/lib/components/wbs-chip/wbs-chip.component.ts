import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-wbs-chip',
  templateUrl: './wbs-chip.component.html',
  styleUrls: ['./wbs-chip.component.scss'],
})
export class WbsChipComponent implements OnInit {
  @Input() treeName: string;
  @Input() nodeName: string;

  constructor() {}

  ngOnInit(): void {}
}
