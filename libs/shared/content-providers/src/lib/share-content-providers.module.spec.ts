import { async, TestBed } from '@angular/core/testing';
import { ShareContentProvidersModule } from './share-content-providers.module';

describe('ShareContentProvidersModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ShareContentProvidersModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(ShareContentProvidersModule).toBeDefined();
  });
});
