import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsSelectedTagsViewComponent } from './components/wbs-selected-tags-view/wbs-selected-tags-view.component';
import { TranslocoModule } from '@ngneat/transloco';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';

@NgModule({
  imports: [CommonModule, TranslocoModule, SharedLegacyUiModule],
  declarations: [WbsSelectedTagsViewComponent],
  exports: [WbsSelectedTagsViewComponent],
})
export class HcuiWbsUiModule {}
