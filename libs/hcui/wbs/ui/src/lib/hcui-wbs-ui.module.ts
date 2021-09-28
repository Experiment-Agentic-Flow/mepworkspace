import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WbsSelectedTagsViewComponent } from './components/wbs-selected-tags-view/wbs-selected-tags-view.component';
import { WbsChipComponent } from './components/wbs-chip/wbs-chip.component';

@NgModule({
  imports: [CommonModule],
  declarations: [WbsSelectedTagsViewComponent, WbsChipComponent],
  exports: [WbsSelectedTagsViewComponent, WbsChipComponent]
})
export class HcuiWbsUiModule {}
