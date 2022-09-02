import { NgModule } from "@angular/core";
import { CommonModule } from "@angular/common";

import { ClickOnEnterDirective } from "./on-keys/click-on-enter.directive";
import { ClickOnEnterOrSpaceDirective } from "./on-keys/click-on-enter-or-space.directive";
import { ClickOnKeysDirective } from "./on-keys/click-on-keys.directive";
import { KeepFocusOnErrorDirective } from "./keep-focus-on-error.directive";
import { SizeToParentDirective } from "./size-to-parent.directive";
import { TextInputAutoSuggestDirective } from "./text-input/text-input-auto-suggest.directive";
import { TextInputOnChangeValidatorDirective } from "./text-input/text-input-on-change-validator.directive";
import { TextInputOnInputValidatorDirective } from "./text-input/text-input-on-input-validator.directive";
import { TextInputSelectedItemDirective } from "./text-input/text-input-selected-item.directive";
import { InitDirective } from "./init.directive";
import { BlurBranchDirective } from "./blur-branch.directive";
import { JQueryEventToDomEventDirective } from "./jquery-event-to-dom-event.directive";
import { KeysDownDirective } from "./on-keys/keysdown.directive";

@NgModule({
    imports: [
      CommonModule
    ],
    declarations: [
      BlurBranchDirective,
      ClickOnEnterDirective,
      ClickOnEnterOrSpaceDirective,
      ClickOnKeysDirective,
      KeepFocusOnErrorDirective,
      KeysDownDirective,
      InitDirective,
      JQueryEventToDomEventDirective,
      SizeToParentDirective,
      TextInputAutoSuggestDirective,
      TextInputOnChangeValidatorDirective,
      TextInputOnInputValidatorDirective,
      TextInputSelectedItemDirective
    ],
    exports: [
      BlurBranchDirective,
      ClickOnEnterDirective,
      ClickOnEnterOrSpaceDirective,
      ClickOnKeysDirective,
      KeepFocusOnErrorDirective,
      KeysDownDirective,
      InitDirective,
      JQueryEventToDomEventDirective,
      SizeToParentDirective,
      TextInputAutoSuggestDirective,
      TextInputOnChangeValidatorDirective,
      TextInputOnInputValidatorDirective,
      TextInputSelectedItemDirective
    ]
  })
  export class TwineCommonDirectivesModule { }
