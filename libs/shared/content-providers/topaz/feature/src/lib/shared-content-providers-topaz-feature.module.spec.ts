import { async, TestBed } from '@angular/core/testing';
import { SharedContentProvidersTopazFeatureModule } from './shared-content-providers-topaz-feature.module';

describe('SharedContentProvidersTopazFeatureModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [SharedContentProvidersTopazFeatureModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentProvidersTopazFeatureModule).toBeDefined();
  });
});
