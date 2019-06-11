import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { ClickOnEnterDirective } from "./click-on/click-on-enter.directive";
import { ClickOnEnterOrSpaceDirective } from "./click-on/click-on-enter-or-space.directive";
import { ClickOnKeysDirective } from "./click-on/click-on-keys.directive";
import { KeepFocusOnErrorDirective } from "./keep-focus-on-error.directive";
import { SizeToParentDirective } from "./size-to-parent.directive";
import { TextInputAutoSuggestDirective } from "./text-input/text-input-auto-suggest.directive";
import { TextInputOnChangeValidatorDirective } from "./text-input/text-input-on-change-validator.directive";
import { TextInputOnInputValidatorDirective } from "./text-input/text-input-on-input-validator.directive";
import { TextInputSelectedItemDirective } from "./text-input/text-input-selected-item.directive";

@NgModule({
    imports: [
      CommonModule
    ],
    declarations: [
      ClickOnEnterDirective,
      ClickOnEnterOrSpaceDirective,
      ClickOnKeysDirective,
      KeepFocusOnErrorDirective,
      SizeToParentDirective,
      TextInputAutoSuggestDirective,
      TextInputOnChangeValidatorDirective,
      TextInputOnInputValidatorDirective,
      TextInputSelectedItemDirective
    ],
    exports: [
      ClickOnEnterDirective,
      ClickOnEnterOrSpaceDirective,
      ClickOnKeysDirective,
      KeepFocusOnErrorDirective,
      SizeToParentDirective,
      TextInputAutoSuggestDirective,
      TextInputOnChangeValidatorDirective,
      TextInputOnInputValidatorDirective,
      TextInputSelectedItemDirective
    ]
  })
  export class TwineCommonDirectivesModule { }