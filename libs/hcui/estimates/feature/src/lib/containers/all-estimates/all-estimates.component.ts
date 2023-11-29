import { Component, OnDestroy, OnInit } from '@angular/core';

@Component({
  selector: 'mep-all-estimates',
  templateUrl: './all-estimates.component.html',
  styleUrls: ['./all-estimates.component.scss'],
})
export class AllEstimatesComponent implements OnInit, OnDestroy {
  alive = true;

  constructor() {}
  ngOnInit() {}

  ngOnDestroy() {
    this.alive = false;
  }
}
