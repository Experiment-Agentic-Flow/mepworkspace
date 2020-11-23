import { TestBed } from '@angular/core/testing';
import { LaborResolverService } from './labor-resolver.service';
import { CloseoutFacade, TotalLaborLoaded, LaborLoadError } from '@hcworkspace/hcui/closeout/data-access';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { Subject, BehaviorSubject } from 'rxjs';

describe('LaborResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const closeoutFacade: CloseoutFacade = <any>{
      loadTotalLabor() { },
      loadedLabor$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        LaborResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
  });

  it('should be created', () => {
    const service: LaborResolverService = TestBed.inject(LaborResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadTotalLabor()', () => {
    // Arrange
    const service = TestBed.inject(LaborResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacadeStub, 'loadTotalLabor');

    // Act
    service.resolve();

    // Assert
    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action TotalLaborLoaded', () => {
    // Arrange
    const service = TestBed.inject(LaborResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    let hasLoaded = false;
    service.resolve().subscribe(
      () => { hasLoaded = true; },
    );

    // Act
    actions$.next(new TotalLaborLoaded(<any>{}));
    (closeoutFacadeStub.loadedLabor$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action LaborLoadError', () => {
    // Arrange
    const service = TestBed.inject(LaborResolverService);
    let hasError = false;
    service.resolve().subscribe(
      () => { },
      () => { hasError = true; }
    );

    // Act
    actions$.next(new LaborLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
