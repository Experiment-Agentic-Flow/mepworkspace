import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MepBreadcrumbComponent } from './components/mep-breadcrumb/mep-breadcrumb.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { DxListModule, DxSelectBoxModule } from 'devextreme-angular';
import { NgSelectModule } from '@ng-select/ng-select';
import { NgOptionHighlightModule } from '@ng-select/ng-option-highlight';

import { TranslocoModule } from '@ngneat/transloco';

import { DialogModule } from '@ngneat/dialog';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DxListModule,
    DxSelectBoxModule,
    TranslocoModule,
    NgSelectModule,
    NgOptionHighlightModule,
    DialogModule.forRoot(),
  ],
  exports: [MepBreadcrumbComponent],
  declarations: [MepBreadcrumbComponent],
  entryComponents: [MepBreadcrumbComponent],
})
export class SharedUserInterfaceMepNavigationBreadcrumbsModule {}
