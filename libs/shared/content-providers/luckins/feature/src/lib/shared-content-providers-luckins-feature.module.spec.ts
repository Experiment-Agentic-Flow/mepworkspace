import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersLuckinsFeatureModule } from './shared-content-providers-luckins-feature.module';

describe('SharedContentProvidersXLuckinsFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersLuckinsFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersLuckinsFeatureModule).toBeDefined();
  });
});
