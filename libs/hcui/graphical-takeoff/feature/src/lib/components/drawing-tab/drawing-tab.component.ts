import { Component, Input, OnInit } from '@angular/core';

@Component({
  selector: 'mep-drawing-tab',
  templateUrl: './drawing-tab.component.html',
  styleUrls: ['./drawing-tab.component.scss']
})
export class DrawingTabComponent implements OnInit {

  @Input() drawings: any[];

  constructor() { }

  ngOnInit() {
  }

}
