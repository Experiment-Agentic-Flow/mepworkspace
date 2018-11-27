import { Component, OnInit, Input } from '@angular/core';

@Component({
  selector: 'mep-ticksheet-totals',
  templateUrl: './ticksheet-totals.component.html',
  styleUrls: ['./ticksheet-totals.component.css']
})
export class TicksheetTotalsComponent implements OnInit {

  @Input() align;

  constructor() { }

  ngOnInit() {
  }

}
