import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule} from '@angular/material'
import { RouterModule } from '@angular/router';

import { ComboTitleComponent } from './combotitle/combo-title.component';
import { SectionHeaderComponent } from './section-header/section-header.component';
import { TabComponent, TabsComponent } from './tabs/TabsComponent';
import { BreadcrumbComponent } from './breadcrumb/BreadcrumbComponent';
import { BsDropdownComponent } from './BsDropdownComponent';

@NgModule({
  declarations: [
    ComboTitleComponent,
    SectionHeaderComponent,
    TabComponent,
    TabsComponent,
    BreadcrumbComponent,
    BsDropdownComponent
  ],
  imports: [
    CommonModule,
    MatIconModule,
    RouterModule
  ],
  exports: [
    ComboTitleComponent,
    SectionHeaderComponent,
    TabComponent,
    TabsComponent,
    BreadcrumbComponent,
    BsDropdownComponent
  ]
})
export class TwineCommonModule { }
