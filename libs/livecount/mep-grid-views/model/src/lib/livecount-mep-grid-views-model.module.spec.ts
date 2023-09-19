import { TestBed, waitForAsync } from '@angular/core/testing';
import { LivecountMepGridViewsModelModule } from './livecount-mep-grid-views-model.module';

describe('LivecountMepGridViewsModelModule', () => {
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [LivecountMepGridViewsModelModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(LivecountMepGridViewsModelModule).toBeDefined();
  });
});
