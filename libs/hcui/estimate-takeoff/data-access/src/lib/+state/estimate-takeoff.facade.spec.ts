import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore()]
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject(EstimateTakeoffFacade);
    expect(subject).toBeTruthy();
  });

  describe('activated$', () => {
    it('should return the activated status of the EstimateTakeoff', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === estimateTakeoffQuery.getEstimateTakeoffActivated) {
          return of(true);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(EstimateTakeoffFacade);

      const emits = [];
      subject.activated$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(true);
    });
  });

  describe('isAddTakeoffItemSliderOpened$', () => {
    it('should return the toggle status of the add takeoff slider', () => {
      const mockStore = TestBed.inject(Store);
      spyOn(mockStore, 'select').and.callFake(selector => {
        if (selector === estimateTakeoffQuery.getIsAddTakeoffItemSliderOpened) {
          return of(true);
        }

        return EMPTY;
      });

      const subject = TestBed.inject(EstimateTakeoffFacade);

      const emits = [];
      subject.isAddTakeoffItemSliderOpened$.subscribe(result => emits.push(result));
      expect(emits[0]).toEqual(true);
    });
  });
});
