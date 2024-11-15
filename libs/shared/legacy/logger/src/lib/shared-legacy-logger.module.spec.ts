import { TestBed, waitForAsync } from '@angular/core/testing';
import { DxListModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { LoggerConfig } from './config/logger.config';
import { SharedLegacyLoggerModule } from './shared-legacy-logger.module';

describe('SharedLegacyLoggerModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [SharedLegacyLoggerModule, DxListModule, DxPopupModule, DxTemplateModule],
      providers: [{ provide: LoggerConfig, useValue: {} }],
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedLegacyLoggerModule).toBeDefined();
  });
});
