import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule} from '@angular/material'

import { ComboTitleComponent } from './combotitle/combo-title.component';
import { SectionHeaderComponent } from './section-header/section-header.component';

@NgModule({
  declarations: [
    ComboTitleComponent,
    SectionHeaderComponent
  ],
  imports: [
    CommonModule,
    MatIconModule
  ],
  exports: [
    ComboTitleComponent,
    SectionHeaderComponent
  ]
})
export class TwineCommonModule { }
