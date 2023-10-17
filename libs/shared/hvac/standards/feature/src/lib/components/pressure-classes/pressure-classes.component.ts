import { Component } from '@angular/core';
import { Shape } from '@hcworkspace/shared/hvac/standards/model';
import { DimensionsComponent } from '../dimensions/dimensions.component';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { TranslocoModule } from '@ngneat/transloco';

@Component({
    selector: 'mep-hvac-standards-pressure-classes',
    templateUrl: './pressure-classes.component.html',
    styleUrls: ['./pressure-classes.component.scss'],
    standalone: true,
    imports: [
        TranslocoModule,
        NgSelectModule,
        FormsModule,
        NgFor,
        NgIf,
        DimensionsComponent,
    ],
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
