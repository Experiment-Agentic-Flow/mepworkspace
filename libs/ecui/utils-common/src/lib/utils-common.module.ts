import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import './components/extensions/extensions.module';
import { CookieService } from 'ngx-cookie-service';
import { TranslocoModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { FormatDatePipe } from './components/pipes/format-date.pipe';
import { TwineCommonDirectivesModule } from './components/directives/twine-common-directives.module';
import { NonDeletedPipe } from './components/pipes/non-deleted-pipe';

@NgModule({
    imports: [
        CommonModule,
        TwineCommonDirectivesModule,
        TranslocoModule,
        TranslocoLocaleModule,
        BusyDirective, FormatDatePipe, NonDeletedPipe
    ],
    exports: [
        BusyDirective,
        TwineCommonDirectivesModule,
        FormatDatePipe,
        NonDeletedPipe,
    ],
    providers: [CookieService]
})
export class UtilsCommonModule {
  public static forRoot(): ModuleWithProviders<UtilsCommonModule> {
    return {
      ngModule: UtilsCommonModule,
      providers: []
    };
  }
}
