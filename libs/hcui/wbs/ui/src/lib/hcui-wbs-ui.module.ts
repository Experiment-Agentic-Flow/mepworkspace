import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsSelectedTagsViewComponent } from './components/wbs-selected-tags-view/wbs-selected-tags-view.component';
import { TranslocoModule } from '@jsverse/transloco';
import { SharedLegacyUiModule } from '@hcworkspace/shared/legacy/ui';
import { SharedUserInterfaceMepChipsModule } from '@hcworkspace/shared/user-interface/mep-chips';

@NgModule({
  imports: [CommonModule, TranslocoModule, SharedUserInterfaceMepChipsModule, SharedLegacyUiModule],
  declarations: [WbsSelectedTagsViewComponent],
  exports: [WbsSelectedTagsViewComponent],
})
export class HcuiWbsUiModule {}
