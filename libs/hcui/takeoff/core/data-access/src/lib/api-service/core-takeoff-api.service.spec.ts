import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { ItemMeasureType } from '@hcworkspace/data-models/estimate-models';
import { ActiveTakeoff, TakeoffContext } from '@hcworkspace/hcui/takeoff/core/model';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { CoreTakeoffFacade } from '../+state/core-takeoff.facade';
import { CoreTakeoffApiService } from './core-takeoff-api.service';

describe('CoreTakeoffApiService', () => {
  let facadeMock: CoreTakeoffFacade;

  beforeEach(() => {
    jest.resetAllMocks();
    facadeMock = MockService(CoreTakeoffFacade, {
      activeTakeoff$: EMPTY,
      activeTakeoff: signal(null as unknown as ActiveTakeoff),
      isMeasureLinked$: EMPTY,
      takeoffContext$: EMPTY,
      contentLoadFailed$: EMPTY,
      linkedMeasureCommitRequested$: EMPTY,
      measureTypeChanged$: EMPTY,
      takeoffQuantityCleared$: EMPTY,
      takeoffStarted$: EMPTY,
      takeoffFinished$: EMPTY,
      takeoffCreated$: EMPTY,
      takeoffError$: EMPTY,
      takeoffSaved$: EMPTY,
      cancelTakeoff: jest.fn(),
      commitTakeoff: jest.fn(),
      updateTakeoffCount: jest.fn(),
      updateTakeoffLength: jest.fn(),
      descriptionUpdated: jest.fn(),
      catalogNumberUpdated: jest.fn(),
      itemTypeUpdated: jest.fn(),
      manufacturerUpdated: jest.fn(),
      measureTypeChanged: jest.fn(),
      generateNewItemId: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [CoreTakeoffApiService, { provide: CoreTakeoffFacade, useValue: facadeMock }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(CoreTakeoffApiService);
    expect(service).toBeTruthy();
  });

  describe('observables', () => {
    it('should delegate activeTakeoff$ to facade', () => {
      // Arrange
      const subject = new Subject<ActiveTakeoff>();
      facadeMock.activeTakeoff$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: ActiveTakeoff[] = [];
      service.activeTakeoff$.subscribe((v) => emits.push(v));

      // Act
      const mockTakeoff = { count: 5 } as ActiveTakeoff;
      subject.next(mockTakeoff);

      // Assert
      expect(emits[0]).toEqual(mockTakeoff);
    });

    it('should delegate isMeasureLinked$ to facade', () => {
      // Arrange
      const subject = new Subject<boolean>();
      facadeMock.isMeasureLinked$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: boolean[] = [];
      service.isMeasureLinked$.subscribe((v) => emits.push(v));

      // Act
      subject.next(true);

      // Assert
      expect(emits[0]).toBe(true);
    });

    it('should delegate takeoffContext$ to facade', () => {
      // Arrange
      const subject = new Subject<TakeoffContext>();
      facadeMock.takeoffContext$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: TakeoffContext[] = [];
      service.takeoffContext$.subscribe((v) => emits.push(v));

      // Act
      const mockContext = { isTwoStageCommit: false, isLinkedMeasureCommitted: true } as TakeoffContext;
      subject.next(mockContext);

      // Assert
      expect(emits[0]).toEqual(mockContext);
    });

    it('should delegate contentLoadFailed$ to facade', () => {
      // Arrange
      const subject = new Subject<boolean>();
      facadeMock.contentLoadFailed$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: boolean[] = [];
      service.contentLoadFailed$.subscribe((v) => emits.push(v));

      // Act
      subject.next(true);

      // Assert
      expect(emits[0]).toBe(true);
    });

    it('should delegate linkedMeasureCommitRequested$ to facade', () => {
      // Arrange
      const subject = new Subject<void>();
      facadeMock.linkedMeasureCommitRequested$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.linkedMeasureCommitRequested$.subscribe(spy);

      // Act
      subject.next();

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should delegate measureTypeChanged$ to facade', () => {
      // Arrange
      const subject = new Subject<{ measureType: ItemMeasureType }>();
      facadeMock.measureTypeChanged$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: { measureType: ItemMeasureType }[] = [];
      service.measureTypeChanged$.subscribe((v) => emits.push(v));

      // Act
      subject.next({ measureType: ItemMeasureType.Count });

      // Assert
      expect(emits[0]).toEqual({ measureType: ItemMeasureType.Count });
    });

    it('should delegate takeoffQuantityCleared$ to facade', () => {
      // Arrange
      const subject = new Subject<void>();
      facadeMock.takeoffQuantityCleared$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffQuantityCleared$.subscribe(spy);

      // Act
      subject.next();

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should delegate takeoffStarted$ to facade', () => {
      // Arrange
      const subject = new Subject<ActiveTakeoff>();
      facadeMock.takeoffStarted$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const emits: ActiveTakeoff[] = [];
      service.takeoffStarted$.subscribe((v) => emits.push(v));

      // Act
      const mockTakeoff = { count: 1 } as ActiveTakeoff;
      subject.next(mockTakeoff);

      // Assert
      expect(emits[0]).toEqual(mockTakeoff);
    });

    it('should delegate takeoffFinished$ to facade', () => {
      // Arrange
      const subject = new Subject<void>();
      facadeMock.takeoffFinished$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffFinished$.subscribe(spy);

      // Act
      subject.next();

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should delegate takeoffCreated$ to facade', () => {
      // Arrange
      const subject = new Subject<void>();
      facadeMock.takeoffCreated$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffCreated$.subscribe(spy);

      // Act
      subject.next();

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should delegate takeoffError$ to facade', () => {
      // Arrange
      const subject = new Subject<void>();
      facadeMock.takeoffError$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffError$.subscribe(spy);

      // Act
      subject.next();

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });

    it('should delegate takeoffSaved$ to facade', () => {
      // Arrange
      const subject = new Subject<void>();
      facadeMock.takeoffSaved$ = subject.asObservable();
      const service = TestBed.inject(CoreTakeoffApiService);
      const spy = jest.fn();
      service.takeoffSaved$.subscribe(spy);

      // Act
      subject.next();

      // Assert
      expect(spy).toHaveBeenCalledTimes(1);
    });
  });

  describe('signals', () => {
    it('should delegate activeTakeoff signal to facade', () => {
      // Arrange
      const mockTakeoff = { count: 3 } as ActiveTakeoff;
      facadeMock.activeTakeoff = signal(mockTakeoff);
      const service = TestBed.inject(CoreTakeoffApiService);

      // Assert
      expect(service.activeTakeoff()).toEqual(mockTakeoff);
    });
  });

  describe('cancelTakeoff()', () => {
    it('should delegate to facade.cancelTakeoff', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.cancelTakeoff();

      // Assert
      expect(facadeMock.cancelTakeoff).toHaveBeenCalledTimes(1);
    });
  });

  describe('commitTakeoff()', () => {
    it('should delegate to facade.commitTakeoff', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.commitTakeoff();

      // Assert
      expect(facadeMock.commitTakeoff).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateTakeoffCount()', () => {
    it('should delegate to facade.updateTakeoffCount with quantity', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.updateTakeoffCount(42);

      // Assert
      expect(facadeMock.updateTakeoffCount).toHaveBeenCalledWith(42);
    });
  });

  describe('updateTakeoffLength()', () => {
    it('should delegate to facade.updateTakeoffLength with quantity', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.updateTakeoffLength(3.14);

      // Assert
      expect(facadeMock.updateTakeoffLength).toHaveBeenCalledWith(3.14);
    });
  });

  describe('descriptionUpdated()', () => {
    it('should delegate to facade.descriptionUpdated with description', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.descriptionUpdated('New pipe description');

      // Assert
      expect(facadeMock.descriptionUpdated).toHaveBeenCalledWith('New pipe description');
    });
  });

  describe('catalogNumberUpdated()', () => {
    it('should delegate to facade.catalogNumberUpdated with catalog number', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.catalogNumberUpdated('CAT-001');

      // Assert
      expect(facadeMock.catalogNumberUpdated).toHaveBeenCalledWith('CAT-001');
    });
  });

  describe('itemTypeUpdated()', () => {
    it('should delegate to facade.itemTypeUpdated with item type', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.itemTypeUpdated('Fitting');

      // Assert
      expect(facadeMock.itemTypeUpdated).toHaveBeenCalledWith('Fitting');
    });
  });

  describe('manufacturerUpdated()', () => {
    it('should delegate to facade.manufacturerUpdated with manufacturer', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.manufacturerUpdated('Acme Corp');

      // Assert
      expect(facadeMock.manufacturerUpdated).toHaveBeenCalledWith('Acme Corp');
    });
  });

  describe('measureTypeChanged()', () => {
    it('should delegate to facade.measureTypeChanged with measure type', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.measureTypeChanged(ItemMeasureType.Length);

      // Assert
      expect(facadeMock.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Length, false);
    });

    it('should delegate to facade.measureTypeChanged with isLengthAndCount flag when provided', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.measureTypeChanged(ItemMeasureType.Count, true);

      // Assert
      expect(facadeMock.measureTypeChanged).toHaveBeenCalledWith(ItemMeasureType.Count, true);
    });
  });

  describe('generateNewItemId()', () => {
    it('should delegate to facade.generateNewItemId', () => {
      // Arrange
      const service = TestBed.inject(CoreTakeoffApiService);

      // Act
      service.generateNewItemId();

      // Assert
      expect(facadeMock.generateNewItemId).toHaveBeenCalledTimes(1);
    });
  });
});
