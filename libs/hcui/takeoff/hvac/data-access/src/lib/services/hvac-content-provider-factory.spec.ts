import { HVACContentProviderFactory } from './hvac-content-provider-factory';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';

describe('HVACContentProviderFactory', () => {
    const featureFlagsApiStub = MockService(FeatureFlagsApi, {
        getFlagStatus: () => signal(false),
    });
    
  beforeEach(() => {

    TestBed.configureTestingModule({
        providers: [
            HVACContentProviderFactory,
            { provide: FeatureFlagsApi, useFactory: () => featureFlagsApiStub },
            { provide: FeatureFlagsApi, useValue: featureFlagsApiStub },

        ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(HVACContentProviderFactory);
    expect(subject).toBeTruthy();
  });


});


