import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { LOGS_FEATURE_KEY, initialState as logsInitialState, logsReducer } from './+state/logs.reducer';
import { LogsEffects } from './+state/logs.effects';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpErrorInterceptor } from './interceptors/http-error.interceptor';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LOGS_FEATURE_KEY, logsReducer, { initialState: logsInitialState }),
    EffectsModule.forFeature([LogsEffects])
  ],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: HttpErrorInterceptor,
      multi: true
    }
  ]
})
export class LoggerModule {}
