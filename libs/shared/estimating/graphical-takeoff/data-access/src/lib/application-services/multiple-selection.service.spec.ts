import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, take } from 'rxjs';
import { ActiveCanvasService } from '../framework/+state/active.canvas.service';
import { MultipleSelectionService } from './multiple-selection.service';
import { TakeoffInProgress } from '@hcworkspace/shared/estimating/graphical-takeoff/api';

describe('MultipleSelectionService', () => {
  let activeCanvasService: ActiveCanvasService;
  let multipleSelectionService: MultipleSelectionService;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService, {
      takeoffInProgress$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [MultipleSelectionService, { provide: ActiveCanvasService, useValue: activeCanvasService }],
    });
  });

  describe('canSelectMultipleAnnotationGroups$', () => {
    it('should return false if add takeoff is active', (done) => {
      activeCanvasService.takeoffInProgress$ = of({ takeoffId: 'takeoff-id' } as TakeoffInProgress);

      multipleSelectionService = TestBed.inject(MultipleSelectionService);

      multipleSelectionService.canSelectMultipleAnnotationGroups$
        .pipe(take(1))
        .subscribe((canSelectMultipleAnnotationGroups) => {
          expect(canSelectMultipleAnnotationGroups).toBe(false);
          done();
        });
    });

    it('should return true if add takeoff is not active', (done) => {
      activeCanvasService.takeoffInProgress$ = of(null);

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
