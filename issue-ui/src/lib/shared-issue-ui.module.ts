/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FooterComponent } from './components/footer/footer.component';
import { HeaderComponent } from './components/header/header.component';
import { IssueOverviewComponent } from './components/issue-overview/issue-overview.component';
import { IssueUiComponent } from './components/issue-ui/issue-ui.component';
import { DxButtonModule } from 'devextreme-angular/ui/button';
import { DxDataGridModule } from 'devextreme-angular/ui/data-grid';

@NgModule({
  imports: [CommonModule, DxButtonModule, DxDataGridModule],
  declarations: [FooterComponent, HeaderComponent, IssueOverviewComponent, IssueUiComponent],
  exports: [IssueUiComponent]
})
export class SharedIssueUiModule {}
