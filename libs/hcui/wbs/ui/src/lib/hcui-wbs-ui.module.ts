import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsSelectedTagsViewComponent } from './components/wbs-selected-tags-view/wbs-selected-tags-view.component';
import { WbsChipComponent } from './components/wbs-chip/wbs-chip.component';
import { TranslocoModule } from '@ngneat/transloco';

@NgModule({
  imports: [CommonModule, TranslocoModule],
  declarations: [WbsSelectedTagsViewComponent, WbsChipComponent],
  exports: [WbsSelectedTagsViewComponent, WbsChipComponent],
})
export class HcuiWbsUiModule {}
