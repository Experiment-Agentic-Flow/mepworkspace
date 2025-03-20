import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { SimpleComboBoxComponent } from "./simple-combo-box/simple-combo-box.component";
import { SimpleTextInputComponent } from "./simple-text-input/simple-text-input.component";
import { SimpleTextInputWithAutoSuggestOptionsComponent } from "./simple-text-input-with-auto-suggest-options/simple-text-input-with-auto-suggest-options.component";
import { TwineCommonDirectivesModule } from '@hcworkspace/ecui/utils-common';
import { GetSuggestionsDataSourceComponent } from "../get-suggestions-data-source/get-suggestions-data-source";
import { SelectedItemDataSourceComponent } from "../selected-item-data-source/selected-item-data-source.component";

@NgModule({
  imports: [
    CommonModule,
    TwineCommonDirectivesModule,
    GetSuggestionsDataSourceComponent,
    SelectedItemDataSourceComponent,
  ],
  declarations: [
    SimpleComboBoxComponent,
    SimpleTextInputComponent,
    SimpleTextInputWithAutoSuggestOptionsComponent
  ],
  exports: [
    SimpleComboBoxComponent,
    SimpleTextInputComponent,
    SimpleTextInputWithAutoSuggestOptionsComponent
  ]
})
export class TwineCommonSimpleControlsModule { }
