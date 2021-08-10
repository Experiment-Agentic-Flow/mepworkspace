import { TestBed } from '@angular/core/testing';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { hot } from '@nrwl/angular/testing';

describe('SharedDrawingsStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of()
  }
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedDrawingsStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub }, 
      ]
    });
  });

  describe('canDeleteDrawing', () => {
       it('should pass for all drawingid', () => {
      const subject = TestBed.inject(SharedDrawingsStateService);

      subject.canDeleteDrawing('drawing-id').subscribe();

      expect(subject.canDeleteDrawing).toBeTruthy();
    });
  });

  describe('multiSelection and reOrdering', () => {
    it('enableMultiSelection$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(true);
  
      subject.enableMultiSelection$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(true);
    });
  
    it('enableMultiSelection$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableMultiSelection$ = of(false);
  
      subject.enableMultiSelection$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(false);
    });
  
    it('enableReordering$ should return true', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(true);
  
      subject.enableReordering$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(true);
    });
  
    it('enableReordering$ should return false', () => {
      const result = [];
      const subject = TestBed.inject(SharedDrawingsStateService);
      subject.enableReordering$ = of(false);
  
      subject.enableReordering$.subscribe((res) => result.push(res));
  
      expect(result[0]).toEqual(false);
    });
  })

  describe('enableNewDrawingList$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_DrawingList: value } });
        const subject = TestBed.inject(SharedDrawingsStateService);
        expect(subject.enableNewDrawingList$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
  
});