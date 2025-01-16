import { TestBed } from '@angular/core/testing';
import { of, ReplaySubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { View } from '@hcworkspace/shared/estimating/drawing-views/model';
import { ViewsFacade } from '../+state/views.facade';
import { DrawingViewsApiService } from './drawing-views-api.service';

describe('DrawingViewsApiService', () => {
  let actions$: ReplaySubject<any>;
  beforeEach(() => {
    const viewsFacade = MockService(ViewsFacade);
    actions$ = new ReplaySubject(1);
    TestBed.configureTestingModule({
      providers: [DrawingViewsApiService, { provide: ViewsFacade, useValue: viewsFacade }],
    });
  });

  describe('allViews$', () => {
    it('should provide all of the views for the current estimate', () => {
      const allViews = [{ id: '1' }, { id: '2' }] as View[];
      const viewsFacade = TestBed.inject(ViewsFacade);
      viewsFacade.allViews$ = of(allViews);
      const subject = TestBed.inject(DrawingViewsApiService);
      let views: View[];
      subject.allViews$.subscribe((allViews) => (views = allViews));

      expect(views).toEqual(allViews);
    });
  });

  describe('loaded$', () => {
    it('should return the boolean of if a view loaded', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      viewsFacade.loaded$ = of(true);

      const subject = TestBed.inject(DrawingViewsApiService);
      let loadedResult;
      subject.loaded$.subscribe((loaded) => (loadedResult = loaded));

      expect(loadedResult).toEqual(true);
    });
  });

  describe('loadViewsForEstimate', () => {
    it('should load all of the views for the specified estimate', () => {
      const viewsFacade = TestBed.inject(ViewsFacade);
      const dispatchSpy = jest.spyOn(viewsFacade, 'loadViewsForEstimate');

      const subject = TestBed.inject(DrawingViewsApiService);
      subject.loadViewsForEstimate('estimate-1');

      expect(dispatchSpy).toHaveBeenCalledWith('estimate-1');
    });
  });
});
