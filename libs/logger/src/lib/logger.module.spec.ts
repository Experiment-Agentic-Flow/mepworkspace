import { waitForAsync, TestBed } from '@angular/core/testing';
import { LoggerModule } from './logger.module';
import { DxListModule, DxPopupModule, DxTemplateModule } from 'devextreme-angular';
import { LoggerConfig } from './config/logger.config';

describe('LoggerModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [LoggerModule,
        DxListModule,
        DxPopupModule,
        DxTemplateModule],
        providers:[{ provide: LoggerConfig, useValue: {}}]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(LoggerModule).toBeDefined();
  });
});
