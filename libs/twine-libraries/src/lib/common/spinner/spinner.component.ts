import { Component, OnInit, Input } from '@angular/core';

// Hm, it's used in various places, incl. AppComponent and EstimateComponent. Perhaps it should be at app level and not component, 
// hence reducing multiple instances to only one. Then app and components can use it by calling a new spinner service w/ start and end.
// Moreover, if we need to display progress, we may add a new component, or at least, make spinner to show progress.
@Component({
  selector: 'hcworkspace-spinner',
  templateUrl: './spinner.component.html',
  styleUrls: ['./spinner.component.scss']
})
export class SpinnerComponent implements OnInit {
  @Input() loading: false;
  constructor() {}

  ngOnInit() {}
}
