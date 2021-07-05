import { TestBed } from '@angular/core/testing';
import { SubResolverService } from './sub-resolver.service';
import { Subject, BehaviorSubject } from 'rxjs';
import { CloseoutFacade, SubLoaded, SubLoadError } from '@hcworkspace/hcui/closeout/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

describe('SubResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const closeoutFacade: CloseoutFacade = <any>{
      loadSubcontractors() { },
      loadedSub$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        SubResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
  });

  it('should be created', () => {
    const service: SubResolverService = TestBed.inject(SubResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadSubcontractors()', () => {
    // Arrange
    const service = TestBed.inject(SubResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacadeStub, 'loadSubcontractors');

    // Act
    service.resolve();

    // Assert
    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action SubLoaded', () => {
    // Arrange
    const service = TestBed.inject(SubResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    let hasLoaded = false;
    service.resolve().subscribe(
      () => { hasLoaded = true; },
    );

    // Act
    actions$.next(new SubLoaded(<any>{}));
    (closeoutFacadeStub.loadedSub$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action SubLoadError', () => {
    // Arrange
    const service = TestBed.inject(SubResolverService);
    let hasError = false;
    service.resolve().subscribe(
      () => { },
      () => { hasError = true; }
    );

    // Act
    actions$.next(new SubLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
