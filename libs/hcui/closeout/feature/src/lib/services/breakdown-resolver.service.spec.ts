import { TestBed } from '@angular/core/testing';
import { CloseoutFacade, BreakdownLoaded, BreakdownLoadError } from '@hcworkspace/hcui/closeout/data-access';
import { BreakdownResolverService } from './breakdown-resolver.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { provideMockActions } from '@ngrx/effects/testing';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject } from 'rxjs';

describe('BreakdownResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() =>  {
    actions$ = new Subject();
    const closeoutFacade: CloseoutFacade = <any>{
      loadBreakdown() { },
      loadedBreakdown$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        BreakdownResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
  });

  it('should be created', () => {
    const service: BreakdownResolverService = TestBed.inject(BreakdownResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadBreakdown()', () => {
    // Arrange
    const service = TestBed.inject(BreakdownResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacadeStub, 'loadBreakdown');

    // Act
    service.resolve();

    // Assert
    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action BreakdownLoaded', () => {
    // Arrange
    const service = TestBed.inject(BreakdownResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    let hasLoaded = false;
    service.resolve().subscribe(
      () => { hasLoaded = true; },
    );

    // Act
    actions$.next(new BreakdownLoaded(<any>{}));
    (closeoutFacadeStub.loadedBreakdown$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action BreakdownLoadError', () => {
    // Arrange
    const service = TestBed.inject(BreakdownResolverService);
    let hasError = false;
    service.resolve().subscribe(
      () => { },
      () => { hasError = true; }
    );

    // Act
    actions$.next(new BreakdownLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });


});
