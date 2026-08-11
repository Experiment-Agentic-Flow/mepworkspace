import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffSignalRDataAccessModule } from './quantity-takeoff-signalr-data-access.module';
import { EffectsModule } from '@ngrx/effects';
import { provideMockActions } from '@ngrx/effects/testing';
import { ReplaySubject, of } from 'rxjs';
import { signal } from '@angular/core';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { CustomerApi } from '@hcworkspace/shared/platform/mep-license/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { QuantityTakeoffApi } from '@hcworkspace/livecount/quantity-takeoff/api';
import {
  QUANTITY_TAKEOFF_BASE_URI,
  QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI,
} from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { StoreModule } from '@ngrx/store';

describe('QuantityTakeoffSignalRDataAccessModule', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [StoreModule.forRoot({}), EffectsModule.forRoot([]), QuantityTakeoffSignalRDataAccessModule],
      providers: [
        provideMockActions(() => new ReplaySubject(1)),
        { provide: CustomerApi, useValue: { selectedCustomerId: signal('') } },
        { provide: FeatureFlagsApi, useValue: { getFlagStatus: () => signal(true) } },
        { provide: AuthenticateApi, useValue: { userId: signal('') } },
        { provide: EstimatesApi, useValue: { selectedEstimateId$: of('') } },
        { provide: ModelsApi, useValue: {} },
        { provide: QuantityTakeoffApi, useValue: {} },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useValue: 'https://test-qto' },
        { provide: QUANTITY_TAKEOFF_ORCHESTRATOR_BASE_URI, useValue: 'https://test-orchestrator' },
      ],
    });
  });

  it('should create the module', () => {
    const module = TestBed.inject(QuantityTakeoffSignalRDataAccessModule);
    expect(module).toBeTruthy();
  });
});
