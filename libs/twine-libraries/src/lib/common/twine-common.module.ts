import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule} from '@angular/material'
import { RouterModule } from '@angular/router';

import { ComboTitleComponent } from './combotitle/combo-title.component';
import { SectionHeaderComponent } from './section-header/section-header.component';
import { TabComponent, TabsComponent } from './tabs/TabsComponent';
import { BreadcrumbComponent } from './breadcrumb/BreadcrumbComponent';
import { BsDropdownComponent } from './BsDropdownComponent';
import { PrimaryButtonComponent } from './buttons/PrimaryButtonComponent';
import { IconButtonComponent } from './buttons/IconButtonComponent';
import { SecondaryButtonComponent } from './buttons/SecondaryButtonComponent';

@NgModule({
  declarations: [
    ComboTitleComponent,
    SectionHeaderComponent,
    TabComponent,
    TabsComponent,
    BreadcrumbComponent,
    BsDropdownComponent,
    PrimaryButtonComponent,
    IconButtonComponent,
    SecondaryButtonComponent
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
    BsDropdownComponent,
    PrimaryButtonComponent,
    IconButtonComponent,
    SecondaryButtonComponent
  ]
})
export class TwineCommonModule { }
