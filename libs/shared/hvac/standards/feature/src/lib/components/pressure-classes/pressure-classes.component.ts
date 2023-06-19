import { Component, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Shape } from '@hcworkspace/shared/hvac/standards/model';

@Component({
  selector: 'mep-hvac-standards-pressure-classes',
  templateUrl: './pressure-classes.component.html',
  styleUrls: ['./pressure-classes.component.scss'],
})
export class PressureClassesComponent {
  shapes = [
    Shape.Rectangular,
    Shape.Round
  ];
  isSelectShapeDisabled = false;
  selectedShape: Shape = Shape.Rectangular;

  constructor() { }

  onPanelOpened(): void {
    this.isSelectShapeDisabled = true;
  }

  onPanelClosed(): void {
    this.isSelectShapeDisabled = false;
  }
}
