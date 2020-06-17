import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersMockContentDataAccessModule } from './shared-content-providers-mock-content-data-access.module';

describe('SharedContentProvidersMockContentDataAccessModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersMockContentDataAccessModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersMockContentDataAccessModule).toBeDefined();
  });
});
