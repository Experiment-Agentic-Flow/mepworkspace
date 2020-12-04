import { Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'mep-takeoff-toolbar',
  templateUrl: './takeoff-toolbar.component.html',
  styleUrls: ['./takeoff-toolbar.component.scss']
})
export class TakeoffToolbarComponent implements OnInit {
  @Output() addCustomItemClicked = new EventEmitter<any>();

  constructor() {}

  ngOnInit() {}
}
