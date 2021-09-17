import { waitForAsync, TestBed } from '@angular/core/testing';
import { ApplicationSettingsModule } from './application-settings.module';

describe('ApplicationSettingsModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [ApplicationSettingsModule.forRoot(<any>{})]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ApplicationSettingsModule).toBeDefined();
  });
});
