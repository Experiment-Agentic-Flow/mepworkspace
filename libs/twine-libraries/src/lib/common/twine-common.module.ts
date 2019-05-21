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
import { ExpandoRowComponent } from "./expando-row/expando-row.component";

// Experiment for reactive component and its form
import { ReactiveFormsModule } from '@angular/forms'
import { InputRefDirective } from './reactive/InputRefDirective'
import { TextInput1Component } from './reactive/TextInput1Component'
import { TestFormComponent } from './reactive/TestFormComponent'

@NgModule({
  imports: [
    CommonModule,
    MatIconModule,
    RouterModule,
    ReactiveFormsModule
  ],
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
    MoreMenuComponent,
    InputRefDirective,
    TextInput1Component,
    TestFormComponent,
    ExpandoRowComponent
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
    MoreMenuComponent,
    InputRefDirective,
    TextInput1Component,
    TestFormComponent,
    ExpandoRowComponent
  ]
})
export class TwineCommonModule { }
