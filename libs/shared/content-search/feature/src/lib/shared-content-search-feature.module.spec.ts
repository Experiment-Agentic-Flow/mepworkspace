import { async, TestBed } from '@angular/core/testing';
import { SharedContentSearchFeatureModule } from './shared-content-search-feature.module';
import { ComponentCreatorService } from './services/component-creator.service';
import { ComponentFactoryResolver } from '@angular/core';
import { ComponentRegistrationService } from './services/component-registration.service';

describe('ShareContentSearchFeatureModule', () => {
  beforeEach(async(() => {
    return TestBed.configureTestingModule({
      imports: [SharedContentSearchFeatureModule],
      providers: []
    }).compileComponents();
  }));

  it('should create', () => {
    expect(SharedContentSearchFeatureModule).toBeDefined();
  });
});
