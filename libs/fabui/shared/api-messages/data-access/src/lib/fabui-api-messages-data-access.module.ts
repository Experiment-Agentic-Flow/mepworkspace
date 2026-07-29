import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { ApiMessagesDataAccessConfig } from './config/api-messages.config';
import { ApiMessagesFacade } from './+state/api-messages.facade';
import { ApiMessagesInterceptor } from './services/api-messages-interceptor.service';
import { ApiMessagesService } from './services/api-messages.service';

@NgModule({
  imports: [CommonModule],
  providers: [ApiMessagesFacade, ApiMessagesService],
})
export class FabuiApiMessagesDataAccessModule {
  static forRoot(config: ApiMessagesDataAccessConfig): ModuleWithProviders<FabuiApiMessagesDataAccessModule> {
    return {
      ngModule: FabuiApiMessagesDataAccessModule,
      providers: [
        { provide: ApiMessagesDataAccessConfig, useValue: config },
        { provide: HTTP_INTERCEPTORS, useClass: ApiMessagesInterceptor, multi: true },
      ],
    };
  }
}
