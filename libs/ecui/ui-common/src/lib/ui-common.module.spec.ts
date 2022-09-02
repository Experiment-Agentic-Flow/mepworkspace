import { waitForAsync, TestBed } from '@angular/core/testing';
import { UiCommonModule } from './ui-common.module';

describe('UiCommonModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [UiCommonModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(UiCommonModule).toBeDefined();
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
