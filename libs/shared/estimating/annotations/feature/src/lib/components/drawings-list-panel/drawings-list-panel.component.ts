import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'mep-drawings-list-panel',
  templateUrl: './drawings-list-panel.component.html',
  styleUrls: ['./drawings-list-panel.component.scss'],
})
export class DrawingsListPanelComponent implements OnInit {
  drawings: DrawingTest[];

  constructor() {
    this.drawings = Array.from(Array(5000)).map((_, i) => {
      return {
        hasAnnotations: i % 2 === 0,
        name: 'Drawing Name ' + i,
        active: i == 2,
        scaleName: 'Scale Type ' + (i % 4),
      };
    });
  }

  ngOnInit(): void {}
}

export interface DrawingTest {
  name: string;
  scaleName: string;
  active: boolean;
  hasAnnotations: boolean;
}
