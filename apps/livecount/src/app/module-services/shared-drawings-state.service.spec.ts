import { TestBed } from '@angular/core/testing';
import { SharedDrawingsStateService } from './shared-drawings-state.service';
import { of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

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

});