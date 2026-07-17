import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import './components/extensions/extensions.module';
import { CookieService } from 'ngx-cookie-service';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormatDatePipe } from './components/pipes/format-date.pipe';

import { NonDeletedPipe } from './components/pipes/non-deleted-pipe';
import { BlurBranchDirective } from './components/directives/blur-branch.directive';
import { JQueryEventToDomEventDirective } from './components/directives/jquery-event-to-dom-event.directive';
import { ClickOnEnterOrSpaceDirective } from './components/directives/on-keys/click-on-enter-or-space.directive';
import { ClickOnEnterDirective } from './components/directives/on-keys/click-on-enter.directive';
import { ClickOnKeysDirective } from './components/directives/on-keys/click-on-keys.directive';
import { KeysDownDirective } from './components/directives/on-keys/keysdown.directive';
import { SizeToParentDirective } from './components/directives/size-to-parent.directive';
import { TextInputAutoSuggestDirective } from './components/directives/text-input/text-input-auto-suggest.directive';
import { TextInputOnChangeValidatorDirective } from './components/directives/text-input/text-input-on-change-validator.directive';
import { TextInputOnInputValidatorDirective } from './components/directives/text-input/text-input-on-input-validator.directive';
import { TextInputSelectedItemDirective } from './components/directives/text-input/text-input-selected-item.directive';

@NgModule({
  imports: [
    CommonModule,
    TranslocoModule,
    TranslocoLocaleModule,
    BlurBranchDirective,
    ClickOnEnterDirective,
    ClickOnEnterOrSpaceDirective,
    ClickOnKeysDirective,
    KeysDownDirective,
    JQueryEventToDomEventDirective,
    SizeToParentDirective,
    TextInputAutoSuggestDirective,
    TextInputOnChangeValidatorDirective,
    TextInputOnInputValidatorDirective,
    TextInputSelectedItemDirective,
    BusyDirective,
    FormatDatePipe,
    NonDeletedPipe,
  ],
  exports: [
    BlurBranchDirective,
    ClickOnEnterDirective,
    ClickOnEnterOrSpaceDirective,
    ClickOnKeysDirective,
    KeysDownDirective,
    JQueryEventToDomEventDirective,
    SizeToParentDirective,
    TextInputAutoSuggestDirective,
    TextInputOnChangeValidatorDirective,
    TextInputOnInputValidatorDirective,
    TextInputSelectedItemDirective,
    BusyDirective,
    FormatDatePipe,
    NonDeletedPipe,
  ],
  providers: [CookieService],
})
export class UtilsCommonModule {
  public static forRoot(): ModuleWithProviders<UtilsCommonModule> {
    return {
      ngModule: UtilsCommonModule,
      providers: [],
    };
  }
}
