import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BusyDirective } from './directives/busy.directive';

import { ToastService } from './services/toast/toast.service';
import { UtilsConfig } from './config/models/utils-config';
import { UtilsConfigService } from './config/services/utils-config.service';
import './components/extensions/extensions.module';
import { CookieService } from 'ngx-cookie-service';
import { TranslocoModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchPipe } from './components/pipes/search.pipe';
import { FormatDatePipe } from './components/pipes/format-date.pipe';
import { ErrorMessagesComponent } from './components/errormessages/error-messages.component';
import { TwineCommonDirectivesModule } from './components/directives/twine-common-directives.module';
import { TwineDataSourcesModule } from './components/data-sources/twine-data-sources.module';
import { NonDeletedPipe } from './components/pipes/pipe';
import { SafeHtmlPipe } from './components/pipes/safehtml.pipe';

@NgModule({
  imports: [
    CommonModule,
    TwineCommonDirectivesModule,
    TwineDataSourcesModule,
    TranslocoModule,
    TranslocoLocaleModule.forRoot(),
  ],
  declarations: [BusyDirective, ErrorMessagesComponent, SearchPipe, FormatDatePipe, NonDeletedPipe, SafeHtmlPipe],
  exports: [
    BusyDirective,
    TwineCommonDirectivesModule,
    TwineDataSourcesModule,
    ErrorMessagesComponent,
    FormatDatePipe,
    SearchPipe,
    NonDeletedPipe,
    SafeHtmlPipe,
  ],
  providers: [ToastService, CookieService],
})
export class UtilsCommonModule {
  public static forRoot(config: UtilsConfig): ModuleWithProviders<UtilsCommonModule> {
    return {
      ngModule: UtilsCommonModule,
      providers: [
        {
          provide: UtilsConfigService,
          useValue: config,
        },
      ],
    };
  }
}
