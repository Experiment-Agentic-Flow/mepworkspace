import { TestBed } from '@angular/core/testing';
import {
  CloseoutFacade,
  BreakdownLoaded,
  BreakdownLoadError,
  BreakdownPayloadModel,
} from '@hcworkspace/hcui/closeout/data-access';
import { BreakdownResolverService } from './breakdown-resolver.service';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Action, Store } from '@ngrx/store';
import { BehaviorSubject, Subject } from 'rxjs';
import { MockService } from 'ng-mocks';

describe('BreakdownResolverService', () => {
  let actions$: Subject<Action>;
  let closeoutFacade: CloseoutFacade;
  let storeStub: Store;
  let service: BreakdownResolverService;

  beforeEach(() => {
    actions$ = new Subject();
    closeoutFacade = MockService(CloseoutFacade, {
      loadBreakdown() {},
      loadedBreakdown$: new BehaviorSubject(false),
    });
    storeStub = MockService({
      dispatch: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        provideHttpClientTesting(),
        BreakdownResolverService,
        { provide: CloseoutFacade, useValue: closeoutFacade },
        { provide: Store, useValue: storeStub },
        provideMockActions(() => actions$),
      ],
    });

    service = TestBed.inject(BreakdownResolverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call loadBreakdown()', () => {
    // Arrange
    const loadSpy = jest.spyOn(closeoutFacade, 'loadBreakdown');

    // Act
    service.resolve();

    // Assert
    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action BreakdownLoaded', () => {
    // Arrange
    let hasLoaded = false;
    service.resolve().subscribe(() => {
      hasLoaded = true;
    });

    // Act
    actions$.next(new BreakdownLoaded({} as BreakdownPayloadModel));
    (closeoutFacade.loadedBreakdown$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action BreakdownLoadError', () => {
    // Arrange
    let hasError = false;
    service.resolve().subscribe({
      next: () => {},
      error: () => {
        hasError = true;
      },
    });

    // Act
    actions$.next(new BreakdownLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
