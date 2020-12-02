import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss']
})
export class TakeoffToolbarComponent implements OnInit {
  @Output() quickTakeOffClicked = new EventEmitter<any>();
  @Output() searchClicked = new EventEmitter<any>();
  @Output() addCustomItemClicked = new EventEmitter<any>();
  @Output() auditTrailClicked = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {}
}
