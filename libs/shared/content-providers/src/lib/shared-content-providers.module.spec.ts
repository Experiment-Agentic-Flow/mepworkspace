import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersModule } from './shared-content-providers.module';

describe('ShareContentProvidersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersModule],
      providers: []
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersModule).toBeDefined();
  });
});
