import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';

import { FabuiApiMessagesDataAccessModule } from './fabui-api-messages-data-access.module';
import { ApiMessagesDataAccessConfig } from './config/api-messages.config';
import { ApiMessagesInterceptor } from './services/api-messages-interceptor.service';

describe('FabuiApiMessagesDataAccessModule', () => {
  it('provides ApiMessagesDataAccessConfig and interceptor via forRoot', () => {
    const config = new ApiMessagesDataAccessConfig();
    config.defaultContext = 'fabui';

    TestBed.configureTestingModule({
      imports: [FabuiApiMessagesDataAccessModule.forRoot(config)],
    });

    expect(TestBed.inject(ApiMessagesDataAccessConfig)).toBe(config);

    const interceptors = TestBed.inject(HTTP_INTERCEPTORS);
    expect(interceptors.some((interceptor) => interceptor instanceof ApiMessagesInterceptor)).toBe(true);
  });

  it('returns module metadata with providers from forRoot', () => {
    const config = new ApiMessagesDataAccessConfig();

    const moduleWithProviders = FabuiApiMessagesDataAccessModule.forRoot(config);

    expect(moduleWithProviders.ngModule).toBe(FabuiApiMessagesDataAccessModule);
    expect(moduleWithProviders.providers).toEqual([
      { provide: ApiMessagesDataAccessConfig, useValue: config },
      { provide: HTTP_INTERCEPTORS, useClass: ApiMessagesInterceptor, multi: true },
    ]);
  });
});
