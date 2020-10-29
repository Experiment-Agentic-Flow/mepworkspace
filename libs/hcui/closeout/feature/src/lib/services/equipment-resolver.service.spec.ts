import { CloseoutFacade, EquipmentLoaded, EquipmentLoadError } from '@hcworkspace/hcui/closeout/data-access';
import { TestBed } from '@angular/core/testing';
import { EquipmentResolverService } from './equipment-resolver.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Store } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';
import { BehaviorSubject, Subject } from 'rxjs';

describe('EquipmentResolverService', () => {
  let actions$: Subject<any>;

  beforeEach(() => {
    actions$ = new Subject();
    const closeoutFacade: CloseoutFacade = <any>{
      loadEquipment() { },
      loadedEquipment$: new BehaviorSubject(false)
    };
    const storeStub = {
      dispatch() {}
    }

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
      ],
      providers: [
        EquipmentResolverService,
        { provide: CloseoutFacade, useFactory: () => closeoutFacade },
        { provide: Store, useFactory: () => storeStub },
        provideMockActions(() => actions$)
      ],
    });
  });

  it('should be created', () => {
    const service: EquipmentResolverService = TestBed.inject(EquipmentResolverService);
    expect(service).toBeTruthy();
  });

  it('should call loadEquipment()', () => {
    // Arrange
    const service = TestBed.inject(EquipmentResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    const loadSpy = spyOn(closeoutFacadeStub, 'loadEquipment');

    // Act
    service.resolve();

    // Assert
    expect(loadSpy).toHaveBeenCalled();
  });

  it('should provide true on action EquipmentLoaded', () => {
    // Arrange
    const service = TestBed.inject(EquipmentResolverService);
    const closeoutFacadeStub = TestBed.inject(CloseoutFacade);
    let hasLoaded = false;
    service.resolve().subscribe(
      () => { hasLoaded = true; },
    );

    // Act
    actions$.next(new EquipmentLoaded(<any>{}));
    (closeoutFacadeStub.loadedEquipment$ as BehaviorSubject<boolean>).next(true);

    // Assert
    expect(hasLoaded).toEqual(true);
  });

  it('should provide error on action EquipmentLoadError', () => {
    // Arrange
    const service = TestBed.inject(EquipmentResolverService);
    let hasError = false;
    service.resolve().subscribe(
      () => { },
      () => { hasError = true; }
    );

    // Act
    actions$.next(new EquipmentLoadError(<any>{}));

    // Assert
    expect(hasError).toEqual(true);
  });
});
