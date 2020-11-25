import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import {  EstimateTakeoffState, } from './estimate-takeoff.reducer';
import { provideMockStore } from '@ngrx/store/testing';

interface TestSchema {
  estimateTakeoff: EstimateTakeoffState;
}

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        EstimateTakeoffFacade,
        provideMockStore()
      ]
    });
  });

  it('should be created', () => {
    const subject = TestBed.get(EstimateTakeoffFacade);
    expect(subject).toBeTruthy();
  });


});
