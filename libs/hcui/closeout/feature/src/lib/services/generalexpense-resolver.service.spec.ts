import { TestBed } from '@angular/core/testing';
import { GeneralExpenseResolverService } from './generalexpense-resolver.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { Subject, BehaviorSubject } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';

import { CloseoutFacade, GeneralExpenseLoaded, GeneralExpenseLoadError } from '@hcworkspace/hcui/closeout/data-access';
describe('GeneralexpenseResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const closeoutFacade: CloseoutFacade = <any>{
      loadGeneralExpense() { },
      loadedGeneralExpense$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() {}
    }
    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        GeneralExpenseResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ]
    });
  });

  it('should be created', () => {
    const service: GeneralExpenseResolverService = TestBed.inject(GeneralExpenseResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadGeneralExpense()', () => {
    // Arrange
    const service = TestBed.inject(GeneralExpenseResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacadeStub, 'loadGeneralExpense');

    // Act
    service.resolve();

    // Assert
    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action GeneralExpenseLoaded', () => {
    // Arrange
    const service = TestBed.inject(GeneralExpenseResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    let hasLoaded = false;
    service.resolve().subscribe(
      () => { hasLoaded = true; },
    );

    // Act
    actions$.next(new GeneralExpenseLoaded(<any>{}));
    (closeoutFacadeStub.loadedGeneralExpense$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action GeneralExpenseLoadError', () => {
    // Arrange
    const service = TestBed.inject(GeneralExpenseResolverService);
    let hasError = false;
    service.resolve().subscribe(
      () => { },
      () => { hasError = true; }
    );

    // Act
    actions$.next(new GeneralExpenseLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
