import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule} from '@angular/material'

import { ComboTitleComponent } from './combotitle/combo-title.component';
import { SectionHeaderComponent } from './section-header/section-header.component';
import { TabComponent, TabsComponent } from './tabs/TabsComponent';

@NgModule({
  declarations: [
    ComboTitleComponent,
    SectionHeaderComponent,
    TabComponent,
    TabsComponent,
  ],
  imports: [
    CommonModule,
    MatIconModule
  ],
  exports: [
    ComboTitleComponent,
    SectionHeaderComponent,
    TabComponent,
    TabsComponent,
  ]
})
export class TwineCommonModule { }
