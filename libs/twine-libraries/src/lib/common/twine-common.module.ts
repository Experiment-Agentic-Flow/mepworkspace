import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule} from '@angular/material'
import { RouterModule } from '@angular/router';

import { ComboTitleComponent } from './combotitle/combo-title.component';
import { SectionHeaderComponent } from './section-header/section-header.component';
import { TabComponent, TabsComponent } from './tabs/TabsComponent';
import { BreadcrumbComponent } from './breadcrumb/BreadcrumbComponent';
import { BsDropdownComponent } from './BsDropdownComponent';
import { BsComboBoxComponent } from './BsComboBoxComponent';
import { PrimaryButtonComponent } from './buttons/PrimaryButtonComponent';
import { IconButtonComponent } from './buttons/IconButtonComponent';
import { SecondaryButtonComponent } from './buttons/SecondaryButtonComponent';
import { MoreMenuComponent } from "./MoreMenuComponent";

@NgModule({
  declarations: [
    ComboTitleComponent,
    SectionHeaderComponent,
    TabComponent,
    TabsComponent,
    BreadcrumbComponent,
    BsComboBoxComponent,
    BsDropdownComponent,
    PrimaryButtonComponent,
    IconButtonComponent,
    SecondaryButtonComponent,
    MoreMenuComponent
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
    BsComboBoxComponent,
    BsDropdownComponent,
    PrimaryButtonComponent,
    IconButtonComponent,
    SecondaryButtonComponent,
    MoreMenuComponent
  ]
})
export class TwineCommonModule { }
