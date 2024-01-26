import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { EMPTY, of, take } from 'rxjs';
import { ActiveCanvasService, NextTakeoff } from '../framework/+state/active.canvas.service';
import { MultipleSelectionService } from './multiple-selection.service';
import { StateService } from './state.service';

describe('MultipleSelectionService', () => {
  let activeCanvasService: ActiveCanvasService;
  let multipleSelectionService: MultipleSelectionService;
  let stateService: StateService;

  beforeEach(() => {
    activeCanvasService = MockService(ActiveCanvasService, {
      nextTakeoff$: EMPTY,
    });

    stateService = MockService(StateService, {
      canSelectMultipleAnnotationGroups$: EMPTY,
    });

    TestBed.configureTestingModule({
      providers: [
        MultipleSelectionService,
        { provide: ActiveCanvasService, useValue: activeCanvasService },
        { provide: StateService, useValue: stateService },
      ],
    });
  });

  describe('canSelectMultipleAnnotationGroups$', () => {
    it('should return false if add takeoff is active', (done) => {
      activeCanvasService.nextTakeoff$ = of({ takeoffId: 'takeoff-id' } as NextTakeoff);
      stateService.canSelectMultipleAnnotationGroups$ = of(true);

      multipleSelectionService = TestBed.inject(MultipleSelectionService);

      multipleSelectionService.canSelectMultipleAnnotationGroups$
        .pipe(take(1))
        .subscribe((canSelectMultipleAnnotationGroups) => {
          expect(canSelectMultipleAnnotationGroups).toBe(false);
          done();
        });
    });

    [true, false].forEach((value) => {
      it(`should return ${value} if add takeoff is not active and feature flag value is ${value}`, (done) => {
        activeCanvasService.nextTakeoff$ = of(null);
        stateService.canSelectMultipleAnnotationGroups$ = of(value);

        multipleSelectionService = TestBed.inject(MultipleSelectionService);

        multipleSelectionService.canSelectMultipleAnnotationGroups$
          .pipe(take(1))
          .subscribe((canSelectMultipleAnnotationGroups) => {
            expect(canSelectMultipleAnnotationGroups).toBe(value);
            done();
          });
      });
    });
  });
});
