import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UnitComponent } from './containers/unit.component';
import { UnitRowContainerComponent } from './components/unit-row-container/unit-row-container.component';
import { UnitRowExpandedComponent } from './components/unit-row-expanded/unit-row-expanded.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    MatIconModule,
    TwineCommonModule,
    TranslocoModule,
    TranslocoLocaleModule.init()
  ],
  declarations: [
    UnitComponent,
    UnitRowContainerComponent,
    UnitRowExpandedComponent
  ]
})

export class UnitsModule {
  constructor() {
  }
}
