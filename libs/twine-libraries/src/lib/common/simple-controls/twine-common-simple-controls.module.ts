import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { SimpleComboBoxComponent } from "./simple-combo-box/simple-combo-box.component";
import { SimpleTextInputComponent } from "./simple-text-input/simple-text-input.component";
import { SimpleTextInputWithAutoSuggestComponent } from "./simple-text-input-with-auto-suggest/simple-text-input-with-auto-suggest.component";
import { TwineCommonDirectivesModule } from "../directives/twine-common-directives.module";
import { TwineDataSourcesModule } from "../data/twine-data-sources.module";

@NgModule({
  imports: [
    CommonModule,
    TwineCommonDirectivesModule,
    TwineDataSourcesModule
  ],
  declarations: [
    SimpleComboBoxComponent,
    SimpleTextInputComponent,
    SimpleTextInputWithAutoSuggestComponent
  ],
  exports: [
    SimpleComboBoxComponent,
    SimpleTextInputComponent,
    SimpleTextInputWithAutoSuggestComponent
  ]
})
export class TwineCommonSimpleControlsModule { }