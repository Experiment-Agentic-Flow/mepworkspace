import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DxPopupModule, DxButtonModule } from 'devextreme-angular';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { SharedUiModule } from '@hcworkspace/shared/ui';
import { GridViewComponent } from './components/grid-view/grid-view.component';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { HcuiSharedUiModule } from '@hcworkspace/hcui/shared/ui';

@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    TranslocoModule,
    DxButtonModule,
    DxPopupModule,
    TranslocoLocaleModule.init(),
    FormsModule,
    SharedUiModule,
    HcuiSharedUiModule
  ],
  exports: [GridViewComponent],
  declarations: [GridViewComponent],
  providers: []
})
export class ShareModule {}
