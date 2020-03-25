import { TestBed } from '@angular/core/testing';

import { SystemsetupestimateResolveService } from './systemsetupestimate-resolve.service';
import { PicklistsFacade } from '@hcworkspace/persist';
import { of } from 'rxjs';
import { Actions } from '@ngrx/effects';

describe('SystemsetupestimateResolveService', () => {
  beforeEach(() => {
    let picklistFacadeStub = <PicklistsFacade>{
      loadAll: function() {}
    };

    let actionsStub = of();

    TestBed.configureTestingModule({
      providers: [
        { provide: PicklistsFacade, useFactory: () => picklistFacadeStub },
        { provide: Actions, useFactory: () => actionsStub }
      ]
    });

    
  });

  it('should be created', () => {
    const service: SystemsetupestimateResolveService = TestBed.get(SystemsetupestimateResolveService);
    expect(service).toBeTruthy();
  });

});
