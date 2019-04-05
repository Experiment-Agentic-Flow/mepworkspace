import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { LOGS_FEATURE_KEY, initialState as logsInitialState, logsReducer } from './+state/logs.reducer';
import { LogsEffects } from './+state/logs.effects';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpErrorInterceptor } from './interceptors/http-error.interceptor';
import { LoggerConfig } from './config/logger.config';
import { LoggerConfigService } from './services/logger-config.service';
import { LogsComponent } from './components/logs/logs.component';
import { DxListModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';

@NgModule({
  imports: [
    CommonModule,
    DxListModule,
    DxPopupModule,
    DxTemplateModule,
    StoreModule.forFeature(LOGS_FEATURE_KEY, logsReducer, { initialState: logsInitialState }),
    EffectsModule.forFeature([LogsEffects])
  ],
  declarations: [LogsComponent],
  exports: [LogsComponent]
  // providers: [
  //   {
  //     provide: HTTP_INTERCEPTORS,
  //     useClass: HttpErrorInterceptor,
  //     multi: true
  //   }
  // ]
})
export class LoggerModule {
  public static forRoot(config: LoggerConfig): ModuleWithProviders {
    return {
      ngModule: LoggerModule,
      providers: [
        {
          provide: LoggerConfigService,
          useValue: config
        }
      ]
    }
  }
}
