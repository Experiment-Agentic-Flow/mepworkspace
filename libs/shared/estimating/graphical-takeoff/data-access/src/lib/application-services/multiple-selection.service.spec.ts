import { TestBed } from '@angular/core/testing';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MockService } from 'ng-mocks';
import { EMPTY, of, take } from 'rxjs';
import { SharedGraphicalTakeoffFacade } from '../+state/shared-graphical-takeoff.facade';
import { MultipleSelectionService } from './multiple-selection.service';

describe('MultipleSelectionService', () => {
  let multipleSelectionService: MultipleSelectionService;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;

  beforeEach(() => {
    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      takeoffInProgress$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        MultipleSelectionService,
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
      ],
    });
  });

  describe('canSelectMultipleAnnotationGroups$', () => {
    it('should return false if add takeoff is active', (done) => {
      sharedGraphicalTakeoffFacade.takeoffInProgress$ = of({ takeoffId: 'takeoff-id' } as TakeoffInProgress);

      multipleSelectionService = TestBed.inject(MultipleSelectionService);

      multipleSelectionService.canSelectMultipleAnnotationGroups$
        .pipe(take(1))
        .subscribe((canSelectMultipleAnnotationGroups) => {
          expect(canSelectMultipleAnnotationGroups).toBe(false);
          done();
        });
    });

    it('should return true if add takeoff is not active', (done) => {
      sharedGraphicalTakeoffFacade.takeoffInProgress$ = of(null);

      multipleSelectionService = TestBed.inject(MultipleSelectionService);

      multipleSelectionService.canSelectMultipleAnnotationGroups$
        .pipe(take(1))
        .subscribe((canSelectMultipleAnnotationGroups) => {
          expect(canSelectMultipleAnnotationGroups).toBe(true);
          done();
        });
    });
  });
});
