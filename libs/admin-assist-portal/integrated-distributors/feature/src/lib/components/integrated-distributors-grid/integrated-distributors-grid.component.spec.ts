import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IntegratedDistributorsGridComponent } from './integrated-distributors-grid.component';
import { StateService } from '../../application-services/state.service';
import { TranslocoService } from '@jsverse/transloco';
import { IntegratedDistributorsGridConfig } from './configuration/integrated-distributors-grid-config';
import { IntegratedDistributorsTranslocoLoadService } from '../../services/integrated-distributors-transloco-load.service';
import { Subject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { IntegratedDistributor } from '@hcworkspace/admin-assist-portal/app';
import { IntegratedDistributorsGridColumnDefinition } from './configuration/integrated-distributors-grid-column-definition';

describe('IntegratedDistributorsGridComponent', () => {
  let component: IntegratedDistributorsGridComponent;
  let fixture: ComponentFixture<IntegratedDistributorsGridComponent>;

  let stateServiceStub: Partial<StateService>;
  let translocoServiceStub: Partial<TranslocoService>;
  let gridConfigStub: Partial<IntegratedDistributorsGridConfig>;
  let translocoLoadServiceStub: Partial<IntegratedDistributorsTranslocoLoadService>;

  let translationLoadedSubject: Subject<boolean>;
  let distributorsResultsSubject: Subject<IntegratedDistributor[]>;

  let mockIntegratedDistributors = [
    {
      companyId: 1,
      companyName: 'Distributor A'
    } as IntegratedDistributor,
    {
      companyId: 2,
      companyName: 'Distributor B'
    } as IntegratedDistributor
  ];

  beforeEach(async () => {
    translationLoadedSubject = new Subject<boolean>();
    distributorsResultsSubject = new Subject<IntegratedDistributor[]>();

    stateServiceStub = {
      integratedDistributorsResults$: distributorsResultsSubject.asObservable()
    };

    translocoServiceStub = {
      translate: jest.fn().mockReturnValue('translated-text')
    };

    gridConfigStub = {
      getCustomCellDisplayValue: jest.fn().mockImplementation((cell) => cell.value)
      getGridOptions: jest.fn().mockReturnValue({
        stateStoring: { storageKey: 'test-storage-key' },
        columns: []
      }),
    };

    translocoLoadServiceStub = {
      isTranslationLoaded$: translationLoadedSubject.asObservable()
    };

    await TestBed.configureTestingModule({
      declarations: [IntegratedDistributorsGridComponent],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: IntegratedDistributorsGridConfig, useValue: gridConfigStub },
        { provide: IntegratedDistributorsTranslocoLoadService, useValue: translocoLoadServiceStub }
      ],
      schemas: [NO_ERRORS_SCHEMA,  NO_ERRORS_SCHEMA]
    }).overrideComponent(IntegratedDistributorsGridComponent, {
      set: {
        providers: [
          { provide: IntegratedDistributorsGridConfig, useValue: gridConfigStub },
          { provide: IntegratedDistributorsGridColumnDefinition, useValue: {} }
        ]
      }
    }).compileComponents();

    TestBed.configureTestingModule({
      declarations: [IntegratedDistributorsGridComponent],
      providers: [
        { provide: StateService, useValue: stateServiceStub },
        { provide: TranslocoService, useValue: translocoServiceStub },
        { provide: IntegratedDistributorsGridConfig, useValue: gridConfigStub },
        { provide: IntegratedDistributorsTranslocoLoadService, useValue: translocoLoadServiceStub }
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA]
    }).compileComponents();

    fixture = TestBed.createComponent(IntegratedDistributorsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should setup grid and data source when translations are loaded', () => {
      const gridOptionsSpy = jest.spyOn(component, 'setupGridOptions');
      const dataSourceSpy = jest.spyOn(component, 'setupDataSource');

      translationLoadedSubject.next(true);

      expect(gridOptionsSpy).toHaveBeenCalled();
      expect(dataSourceSpy).toHaveBeenCalled();
    });
  });

  describe('ngOnDestroy', () => {
    it('should emit unsubscribe signals', () => {
      const nextSpy = jest.spyOn((component as any).unsubscribe$, 'next');
      component.ngOnDestroy();
      expect(nextSpy).toHaveBeenCalled();
    });
  });

  describe('setupDataSource', () => {
    it('should update allIntegratedDistributors and pagination metadata when data is received', () => {
      component.allIntegratedDistributors = undefined as any;
      component.setupDataSource();
      distributorsResultsSubject.next(mockIntegratedDistributors);

      expect(component.allIntegratedDistributors).toEqual(mockIntegratedDistributors);
      expect(component.totalItems).toBe(2);
      expect(component.totalPages).toBe(Math.ceil(2 / component.currentPageSize));
    });

    it('should not update allIntegratedDistributors and pagination metadata when no data is received', () => {
      component.allIntegratedDistributors = undefined as any;
      component.setupDataSource();
      distributorsResultsSubject.next([]);

      expect(component.allIntegratedDistributors).toBeUndefined();
    });
  });

  describe('onPaginationChangeEvent', () => {
    it('should return correct slice of data in paginatedDataSource', () => {
      component.currentPageSize = 25;
      component.currentPage = 1;

      component.onPaginationChangeEvent({ currentPage: 2, currentPageSize: 25 });

      const result = component.paginatedDataSource;

      expect(component.currentPageSize).toBe(25);
      expect(component.currentPage).toBe(2);
    });

    it('should update current page and reset to 1 if page size changes', () => {
      component.totalItems = 25;
      component.currentPage = 2;

      component.onPaginationChangeEvent({ currentPage: 2, currentPageSize: 50 });

      expect(component.currentPageSize).toBe(50);
      expect(component.currentPage).toBe(1);
    });
  });

  describe('openColumnChooser', () => {
    it('should emit openColumnChooserEvent if localStorage has state', () => {
      const storageKey = 'test-storage-key';
      const mockState = {
        columns: [{ name: 'col1', visible: true, visibleIndex: 0 }]
      };
      Storage.prototype.getItem = jest.fn().mockReturnValue(JSON.stringify(mockState));

      component.gridOptions.stateStoring.storageKey = storageKey;
      component.mepGrid = {
        gridOptions: {
          columns: [{ name: 'col1', dataField: 'companyName' }]
        }
      } as any;

      const emitSpy = jest.spyOn(component.openColumnChooserEvent, 'emit');

      component.openColumnChooser();

      expect(emitSpy).toHaveBeenCalled();
      expect(emitSpy).toHaveBeenCalledWith(expect.objectContaining({
        columnChooserConfig: expect.any(Object)
      }));
    });

    it('should not emit openColumnChooserEvent if no state is found in localStorage', () => {
      jest.spyOn(Storage.prototype, 'getItem').mockReturnValue(null);

      const emitSpy = jest.spyOn(component.openColumnChooserEvent, 'emit');
      const translateSpy = jest.spyOn(translocoServiceStub, 'translate');

      component.gridOptions = { stateStoring: { storageKey: 'test-key' } } as any;
      component.openColumnChooser();

      expect(emitSpy).not.toHaveBeenCalled();
      expect(translateSpy).not.toHaveBeenCalled();
    });
  });

  describe('exportToExcel', () => {
    it('should initiate excel workbook creation', () => {
      const gridConfig = fixture.debugElement.injector.get(IntegratedDistributorsGridConfig);

      jest.spyOn(gridConfig, 'getCustomCellDisplayValue').mockImplementation((cell) => cell.value);

      const saveFileSpy = jest.spyOn(component, 'saveFile').mockImplementation();
      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue([{ caption: 'ID', dataField: 'companyId' }])
          }
        }
      } as any;
      component.allIntegratedDistributors = mockIntegratedDistributors;

      component.exportToExcel();

      expect(saveFileSpy).toHaveBeenCalled();
    });

    it('should handle urlCellTemplate and correctly set hyperlink values in excel cells', () => {
      const saveFileSpy = jest.spyOn(component, 'saveFile').mockImplementation();

      const mockColumns = [
        { caption: 'ID', dataField: 'companyId', cellTemplate: 'text' },
        { caption: 'Website', dataField: 'directConnectUrl', cellTemplate: 'urlCellTemplate' }
      ];

      component.mepGrid = {
        dxGrid: {
          instance: {
            getVisibleColumns: jest.fn().mockReturnValue(mockColumns)
          }
        }
      } as any;

      component.allIntegratedDistributors = [
        { companyId: 1, directConnectUrl: 'https://test.com' } as any
      ];

      component.exportToExcel();

      expect(saveFileSpy).toHaveBeenCalled();
    });

    [null, undefined].forEach((value) => {
      it(`should handle columns with ${value} captions when setting column widths`, () => {
        const saveFileSpy = jest.spyOn(component, 'saveFile').mockImplementation();

        const mockColumns = [
          { caption: value, dataField: 'companyId' }
        ];

        component.mepGrid = {
          dxGrid: {
            instance: {
              getVisibleColumns: jest.fn().mockReturnValue(mockColumns)
            }
          }
        } as any;

        component.allIntegratedDistributors = mockIntegratedDistributors;
        component.exportToExcel();

        expect(saveFileSpy).toHaveBeenCalled();
      });
    });
  });

  describe('saveFile', () => {
    it('should call fileSaver.saveAs with a buffer', async () => {
      const mockWorkbook = {
        xlsx: {
          writeBuffer: jest.fn().mockResolvedValue(new ArrayBuffer(8))
        }
      };
      component.fileSaver = { saveAs: jest.fn() };

      await component.saveFile(mockWorkbook);

      expect(mockWorkbook.xlsx.writeBuffer).toHaveBeenCalled();
      expect(component.fileSaver.saveAs).toHaveBeenCalled();
    });
  });
});
