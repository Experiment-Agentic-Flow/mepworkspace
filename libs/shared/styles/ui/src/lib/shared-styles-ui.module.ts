import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgSelectModule } from '@ng-select/ng-select';
import { StyleSelectorComponent } from './components/style-selector/style-selector.component';

@NgModule({
  imports: [CommonModule, NgSelectModule, FormsModule],
  declarations: [StyleSelectorComponent],
  exports:[StyleSelectorComponent]
})
export class SharedStylesUiModule {}
