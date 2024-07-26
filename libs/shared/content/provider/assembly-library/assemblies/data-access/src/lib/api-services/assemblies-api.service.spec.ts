import { TestBed } from '@angular/core/testing';
import { MockStore, provideMockStore } from '@ngrx/store/testing';
import { of, ReplaySubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { AssembliesApiService } from './assemblies-api.service';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { FeatureToggleData } from '@hcworkspace/shared/feature-flags/model';

describe('AssembliesApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    
    TestBed.configureTestingModule({
      providers: [
        AssembliesApiService,
        provideMockStore({}), 
        provideMockActions(() => actions$),       
      ],
    });
  });

  afterEach(() => {
    TestBed.inject(MockStore).resetSelectors();
  });

  it('should be created', () => {
    const service: AssembliesApiService = TestBed.inject(AssembliesApiService);
    expect(service).toBeTruthy();
  });

});