import { TestBed } from '@angular/core/testing';
import { EstimateTakeoffFacade } from './estimate-takeoff.facade';
import { provideMockStore } from '@ngrx/store/testing';
import { Store } from '@ngrx/store';
import { EMPTY, of } from 'rxjs';
import { estimateTakeoffQuery } from './estimate-takeoff.selectors';
import { initialState } from './estimate-takeoff.reducer';
import * as EstimateTakeoffActions from './estimate-takeoff.actions';

describe('EstimateTakeoffFacade', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [EstimateTakeoffFacade, provideMockStore({ initialState })]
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

  describe('toggleAddTakeoffItemSlider', () => {
    it('should dispatch an action to toggle the Add Takeoff Item Slider', () => {
      const mockStore = TestBed.inject(Store);
      mockStore.dispatch = jasmine.createSpy('dispatch');
      const subject = TestBed.inject(EstimateTakeoffFacade);

      subject.toggleAddTakeoffItemSlider(true);

      expect(mockStore.dispatch).toHaveBeenCalledWith(
        EstimateTakeoffActions.toggleAddTakeoffItemSlider({ opened: true })
      );
    });
  });
});
