import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';

import { BulkEditLoadComponent } from './bulkedit-load.component';
import { BulkEditFacade, BulkEditFilterProviderService } from '@hcworkspace/electricaldomain/bulkedit/data-access';

describe('BulkEditLoadComponent', () => {
  let component: BulkEditLoadComponent;
  let fixture: ComponentFixture<BulkEditLoadComponent>;
  let bulkEditFacadeMock: BulkEditFacade;
  let filterProviderMock: Pick<BulkEditFilterProviderService, 'filter$' | 'requestFilter' | 'shouldWaitForFilter'>;
  let mockParamMap: { get: jest.Mock };
  let shouldWaitForFilter: boolean;

  beforeEach(async () => {
    jest.resetAllMocks();

    bulkEditFacadeMock = MockService(BulkEditFacade);
    bulkEditFacadeMock.bulkLoadsSignal = signal([]);
    bulkEditFacadeMock.bulkLoadsLoadedSignal = signal(true);
    bulkEditFacadeMock.loadRowOptionsSignal = signal({});
    bulkEditFacadeMock.isWaitingForFilterSignal = signal(false);
    bulkEditFacadeMock.getBulkLoads = jest.fn();
    bulkEditFacadeMock.getRowLoadOptionsWithCurrentState = jest.fn();

    shouldWaitForFilter = false;

    filterProviderMock = {
      filter$: EMPTY,
      requestFilter: jest.fn(),
      get shouldWaitForFilter() {
        return shouldWaitForFilter;
      },
    };

    mockParamMap = { get: jest.fn().mockReturnValue('proj-1') };

    await TestBed.configureTestingModule({
      imports: [
        BulkEditLoadComponent,
        TranslocoTestingModule.forRoot({ langs: {}, translocoConfig: { availableLangs: ['en'], defaultLang: 'en' } }),
      ],
      providers: [
        { provide: BulkEditFacade, useValue: bulkEditFacadeMock },
        { provide: BulkEditFilterProviderService, useValue: filterProviderMock },
        {
          provide: ActivatedRoute,
          useValue: { parent: { snapshot: { paramMap: mockParamMap } } },
        },
      ],
    }).compileComponents();
  });

  function createComponent(): void {
    fixture = TestBed.createComponent(BulkEditLoadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should request the load filter when created', () => {
    // Act
    createComponent();

    // Assert
    expect(filterProviderMock.requestFilter).toHaveBeenCalledWith('load');
  });

  describe('ngOnInit', () => {
    it('should dispatch getBulkLoads when projectId is present and waitForFilter is disabled', () => {
      // Arrange
      mockParamMap.get.mockReturnValue('proj-1');

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1', undefined);
    });

    it('should not dispatch getBulkLoads on init when waitForFilter is enabled', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).not.toHaveBeenCalled();
    });

    it('should not dispatch getBulkLoads when projectId is absent', () => {
      // Arrange
      mockParamMap.get.mockReturnValue(null);

      // Act
      createComponent();

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).not.toHaveBeenCalled();
    });

    it('should dispatch getBulkLoads with included load ids when the filter arrives', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();
      createComponent();

      // Act
      filterSubject.next({ include: ['load-1', 'load-2'] });

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1', ['load-1', 'load-2']);
    });

    it('should dispatch getBulkLoads without load ids when only excluded load ids are provided', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();
      createComponent();

      // Act
      filterSubject.next({ exclude: ['load-2'] });

      // Assert
      expect(bulkEditFacadeMock.getBulkLoads).toHaveBeenCalledWith('proj-1', undefined);
    });

    it('should keep the loaded grid data unchanged when the filter only excludes ids', () => {
      // Arrange
      const filterSubject = new BehaviorSubject<any>(undefined);
      shouldWaitForFilter = true;
      filterProviderMock.filter$ = filterSubject.asObservable();
      bulkEditFacadeMock.bulkLoadsSignal = signal([
        { id: 'load-1', name: 'Load 1', description: 'Visible load' } as any,
        { id: 'load-2', name: 'Load 2', description: 'Hidden load' } as any,
      ]);
      createComponent();

      // Act
      filterSubject.next({ exclude: ['load-2'] });

      // Assert
      expect(component.gridDataSource()).toEqual([
        expect.objectContaining({ id: 'load-1', name: 'Load 1' }),
        expect.objectContaining({ id: 'load-2', name: 'Load 2' }),
      ]);
    });
  });
});
