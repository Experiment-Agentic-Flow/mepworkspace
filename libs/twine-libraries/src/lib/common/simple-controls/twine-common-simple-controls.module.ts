import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { SimpleComboBoxComponent } from "./simple-combo-box/simple-combo-box.component";
import { SimpleTextInputComponent } from "./simple-text-input/simple-text-input.component";
import { SimpleTextInputWithAutoSuggestOptionsComponent } from "./simple-text-input-with-auto-suggest-options/simple-text-input-with-auto-suggest-options.component";
import { TwineCommonDirectivesModule } from "../directives/twine-common-directives.module";
import { TwineDataSourcesModule } from "../data-sources/twine-data-sources.module";

@NgModule({
  imports: [
    CommonModule,
    TwineCommonDirectivesModule,
    TwineDataSourcesModule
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