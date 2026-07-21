import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { TakeoffAuditTrailTypicalDetailGridComponent } from './takeoff-audit-trail-typical-detail-grid.component';
import { EstimateTakeoffFacade } from '@hcworkspace/takeoff/estimate/data-access';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { MEPGridComponent, MEPGridHelperService } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffAuditTrailTypicalDetailGridConfig } from './configuration/takeoff-audit-trail-typical-detail-grid.config';
import { TakeoffAuditTrailTypicalDetailGridColumnDefinition } from './configuration/takeoff-audit-trail-typical-detail-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { signal, ViewContainerRef, provideZoneChangeDetection } from '@angular/core';
import { WbsCellTemplateExtensions } from '@hcworkspace/hcui/wbs/feature';

describe('TakeoffAuditTrailTypicalDetailGridComponent ', () => {
  let component: TakeoffAuditTrailTypicalDetailGridComponent;
  let fixture: ComponentFixture<TakeoffAuditTrailTypicalDetailGridComponent>;
  let auditTrailExpandedRowDetailsSubject: Subject<any[]>;
  let mockEstimateTakeoffFacade: Partial<EstimateTakeoffFacade>;
  let mockGridHelperService: Partial<MEPGridHelperService>;
  const mockTypicalHeaderId = 'typical-header-1';
  const mockEstimateId = 'estimate-1';

  const takeoffAuditTrailTypicalDetailGridConfig = {
    options: {
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      selection: {
        showRowSelector: undefined,
      },
      filterRow: {
        showOperationChooser: undefined,
      },
      paging: {
        pageSize: undefined,
      },
      onContentReady: undefined,
      onEditorPreparing: undefined,
      onOptionChanged: undefined,
      onSelectionChanged: undefined,
      columns: [
        {
          dataField: 'catalogNumber',
        },
        {
          dataField: 'itemDescription',
        },
        {
          dataField: 'catalog',
        },
      ],
      stateStoring: { storageKey: '' },
      toolbarOptions: { reorderItems: { isVisible: signal(true), isDisabled: signal(false) } },
      dataSource: [],
      width: 10,
      height: 10,
    },
  };

  const columnDefinitionsStub = {
    wbsColumns: [
      { dataField: 'workBreakdown1', name: 'workBreakdown1' },
      { dataField: 'workBreakdown2', name: 'workBreakdown2' },
    ],
  };

  const hcuiEstimateApiStub = {
    estimateWbsTreeList$: EMPTY,
  };

  beforeEach(async () => {
    auditTrailExpandedRowDetailsSubject = new Subject<any[]>();

    mockEstimateTakeoffFacade = MockService(EstimateTakeoffFacade, {
      auditTrailExpandedRowDetails$: auditTrailExpandedRowDetailsSubject,
      getTypicalLineItemsDetails: jest.fn(),
      updateEstimateLineItemsWbs: jest.fn(),
      updateLineItemsQuantities: jest.fn(),
    });

    mockGridHelperService = MockService(MEPGridHelperService, {
      replaceNoDataElement: jest.fn(),
    });

    await TestBed.configureTestingModule({
      imports: [
        TakeoffAuditTrailTypicalDetailGridComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [MockComponent(MEPGridComponent)],
      providers: [
        { provide: EstimateTakeoffFacade, useFactor: () => mockEstimateTakeoffFacade },
        { provide: TakeoffAuditTrailTypicalDetailGridConfig, useValue: takeoffAuditTrailTypicalDetailGridConfig },
        { provide: TakeoffAuditTrailTypicalDetailGridColumnDefinition, useValue: columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useValue: hcuiEstimateApiStub },
        { provide: MEPGridHelperService, useFactory: () => mockGridHelperService },
        provideZoneChangeDetection(),
      ],
    })
      .overrideComponent(TakeoffAuditTrailTypicalDetailGridComponent, {
        set: {
          providers: [
            { provide: EstimateTakeoffFacade, useFactory: () => mockEstimateTakeoffFacade },
            { provide: TakeoffAuditTrailTypicalDetailGridConfig, useValue: takeoffAuditTrailTypicalDetailGridConfig },
            { provide: TakeoffAuditTrailTypicalDetailGridColumnDefinition, useValue: columnDefinitionsStub },
            { provide: MEPGridHelperService, useFactory: () => mockGridHelperService },
          ],
        },
      })

      .compileComponents();

    fixture = TestBed.createComponent(TakeoffAuditTrailTypicalDetailGridComponent);
    component = fixture.componentInstance;
    component.estimateId = mockEstimateId;
    component.typicalHeaderId = mockTypicalHeaderId;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('WBS', () => {
    describe('Editing', () => {
      it('should not allow edits to wbs field when category matches the typical header wbs category', fakeAsync(() => {
        // Arrange
        fixture.detectChanges();
        component.typicalDetailGrid = { dxGrid: { instance: { refresh: () => {} } } } as any;
        const mockTypicalRowDetails = {
          selectedWbsCategoryName: 'WorkBreakdown1', // typical header category
          parentLineItemId: mockTypicalHeaderId,
          lineItems: [
            {
              id: 'line-1',
              itemDescription: 'Item 1',
              metadata: { createdDate: new Date() },
            },
          ],
        };

        // Set the selectedWbsCategoryName in the component
        auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);
        tick(100);

        // Act
        const mockEditingStartEvent = {
          column: { dataField: 'workBreakdown1' }, // matches typical category but different casing
          cancel: false,
        };
        component.onEditingStart(mockEditingStartEvent as any);

        expect(mockEditingStartEvent.cancel).toBe(true);
      }));

      it('should not allow edits to wbs field when typical header has no wbs category set', fakeAsync(() => {
        // Arrange
        fixture.detectChanges();
        component.typicalDetailGrid = { dxGrid: { instance: { refresh: () => {} } } } as any;
        const mockTypicalRowDetails = {
          selectedWbsCategoryName: undefined, // no typical header category
          parentLineItemId: mockTypicalHeaderId,
          lineItems: [
            {
              id: 'line-1',
              itemDescription: 'Item 1',
              metadata: { createdDate: new Date() },
            },
          ],
        };

        // Set the selectedWbsCategoryName in the component
        auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);
        tick(100);

        // Act
        const mockEditingStartEvent = {
          column: { dataField: 'workBreakdown1' }, // any wbs column should be blocked when no category is set
          cancel: false,
        };
        component.onEditingStart(mockEditingStartEvent as any);

        expect(mockEditingStartEvent.cancel).toBe(true);
      }));

      it('should allow edits to wbs field when category does NOT match the typical header wbs category', fakeAsync(() => {
        // Arrange
        fixture.detectChanges();
        component.typicalDetailGrid = { dxGrid: { instance: { refresh: () => {} } } } as any;
        const mockTypicalRowDetails = {
          selectedWbsCategoryName: 'WorkBreakdown1',
          parentLineItemId: mockTypicalHeaderId,
          lineItems: [
            {
              id: 'line-1',
              itemDescription: 'Item 1',
              metadata: { createdDate: new Date() },
            },
          ],
        };
        // Set the selectedWbsCategoryName in the component
        auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);
        tick(100);
        // Act
        const mockEditingStartEvent = {
          column: { dataField: 'workBreakdown2' }, // different category
          cancel: false,
        };
        component.onEditingStart(mockEditingStartEvent as any);

        expect(mockEditingStartEvent.cancel).toBe(false);
      }));

      it('should allow edits to count column regardless of WBS category', fakeAsync(() => {
        fixture.detectChanges();
        component.typicalDetailGrid = { dxGrid: { instance: { refresh: () => {} } } } as any;
        const mockTypicalRowDetails = {
          selectedWbsCategoryName: 'WorkBreakdown1',
          parentLineItemId: mockTypicalHeaderId,
          lineItems: [
            {
              id: 'line-1',
              itemDescription: 'Item 1',
              metadata: { createdDate: new Date() },
            },
          ],
        };
        auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);
        tick(100);
        const mockEditingStartEvent = {
          column: { dataField: 'count' },
          cancel: false,
        };
        component.onEditingStart(mockEditingStartEvent as any);

        expect(mockEditingStartEvent.cancel).toBe(false);
      }));

      it('should allow edits to length column regardless of WBS category', fakeAsync(() => {
        fixture.detectChanges();
        component.typicalDetailGrid = { dxGrid: { instance: { refresh: () => {} } } } as any;
        const mockTypicalRowDetails = {
          selectedWbsCategoryName: undefined,
          parentLineItemId: mockTypicalHeaderId,
          lineItems: [
            {
              id: 'line-1',
              itemDescription: 'Item 1',
              metadata: { createdDate: new Date() },
            },
          ],
        };
        auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);
        tick(100);
        const mockEditingStartEvent = {
          column: { dataField: 'length' },
          cancel: false,
        };
        component.onEditingStart(mockEditingStartEvent as any);

        expect(mockEditingStartEvent.cancel).toBe(false);
      }));
    });

    describe('Saving', () => {
      it('should save wbs with SET action when wbs value is updated', () => {
        // Arrange
        fixture.detectChanges();

        const mockOldData = {
          estimateId: mockEstimateId,
          workBreakdown1: 'Old Tag',
        };

        const mockNewData = {
          workBreakdown1: 'New Tag',
          wbsMetadata: {
            workBreakdown1: {
              forestId: 'forest-1',
              nodeId: 'node-1',
              treeId: 'tree-1',
              categoryName: 'WorkBreakdown1',
            },
          },
        };

        const mockRowUpdatingEvent = {
          key: 'line-1',
          oldData: mockOldData,
          newData: mockNewData,
        };

        // Act
        component.gridOptions.onRowUpdating(mockRowUpdatingEvent as any);

        // Assert
        expect(mockEstimateTakeoffFacade.updateEstimateLineItemsWbs).toHaveBeenCalledWith({
          estimateId: mockEstimateId,
          lineIds: ['line-1'],
          workBreakdown1: {
            action: 'Set',
            value: 'New Tag',
            metadata: {
              forestId: 'forest-1',
              nodeId: 'node-1',
              treeId: 'tree-1',
              categoryName: 'WorkBreakdown1',
            },
          },
        });
      });

      it('should save wbs with Clear action when wbs value is null or empty i.e cleared', () => {
        // Arrange
        fixture.detectChanges();

        const mockOldData = {
          estimateId: mockEstimateId,
          workBreakdown1: 'Old Tag',
        };

        const mockNewData = {
          workBreakdown1: null, // Clearing the WBS tag
          wbsMetadata: {
            // No metadata for workBreakdown1 since it's being cleared
          },
        };

        const mockRowUpdatingEvent = {
          key: 'line-1',
          oldData: mockOldData,
          newData: mockNewData,
        };

        // Act
        component.gridOptions.onRowUpdating(mockRowUpdatingEvent as any);

        // Assert
        expect(mockEstimateTakeoffFacade.updateEstimateLineItemsWbs).toHaveBeenCalledWith({
          estimateId: mockEstimateId,
          lineIds: ['line-1'],
          workBreakdown1: {
            action: 'Clear',
          },
        });
      });

      it('should NOT call updateEstimateLineItemsWbs when another field is updated', () => {
        // Arrange
        fixture.detectChanges();

        const mockNewData = {
          otherField: 'Other Value',
        };

        const mockRowUpdatingEvent = {
          oldData: {},
          newData: mockNewData,
        };

        // Act
        component.gridOptions.onRowUpdating(mockRowUpdatingEvent as any);

        // Assert
        expect(mockEstimateTakeoffFacade.updateEstimateLineItemsWbs).not.toHaveBeenCalled();
      });
    });

    describe('Cell Extensions', () => {
      describe('isWbsCellHidden', () => {
        it('should return true for isWbsCellHidden when category matches expanded typical wbs category', () => {
          // Setup selectedWbsCategory signal
          component.headerWbsCategoryName.set('WorkBreakdown1'); // matching
          fixture.detectChanges();

          // Simulate cell object
          const cell = { column: { dataField: 'workBreakdown1' } }; // matching

          // Get extension methods
          const ext: WbsCellTemplateExtensions = component.gridOptions.extensionMethods;

          expect(ext.isWbsCellHidden(cell)).toBe(true);
          expect(ext.isWbsCellReadOnly(cell)).toBe(true);
        });

        it('should return false for isWbsCellHidden when category does not match typical wbs category', () => {
          component.headerWbsCategoryName.set('workBreakdown1'); // not matching
          fixture.detectChanges();
          const cell = { column: { dataField: 'workBreakdown2' } }; // not matching
          const ext: WbsCellTemplateExtensions = component.gridOptions.extensionMethods;

          expect(ext.isWbsCellHidden(cell)).toBe(false);
        });

        it('should return false for isWbsCellHidden when typical wbs category is not defined', () => {
          component.headerWbsCategoryName.set(undefined); // not set
          fixture.detectChanges();
          const cell = { column: { dataField: 'workBreakdown2' } };
          const ext: WbsCellTemplateExtensions = component.gridOptions.extensionMethods;

          expect(ext.isWbsCellHidden(cell)).toBe(false);
        });
      });

      describe('isWbsCellReadOnly', () => {
        it('should return true when category matches typical wbs category', () => {
          // Setup selectedWbsCategory signal
          component.headerWbsCategoryName.set('WorkBreakdown1'); // matching
          fixture.detectChanges();

          // Simulate cell object
          const cell = { column: { dataField: 'workBreakdown1' } }; // matching

          // Get extension methods
          const ext: WbsCellTemplateExtensions = component.gridOptions.extensionMethods;

          expect(ext.isWbsCellReadOnly(cell)).toBe(true);
        });

        it('should return true when a typical wbs category is not defined', () => {
          component.headerWbsCategoryName.set(undefined); // no wbs set
          fixture.detectChanges();
          const cell = { column: { dataField: 'workBreakdown2' } };
          const ext: WbsCellTemplateExtensions = component.gridOptions.extensionMethods;

          expect(ext.isWbsCellReadOnly(cell)).toBe(true);
        });

        it('should return false when category does not match typical wbs category', () => {
          component.headerWbsCategoryName.set('workBreakdown1'); // not matching
          fixture.detectChanges();
          const cell = { column: { dataField: 'workBreakdown2' } }; // not matching
          const ext: WbsCellTemplateExtensions = component.gridOptions.extensionMethods;

          expect(ext.isWbsCellReadOnly(cell)).toBe(false);
        });
      });
    });
  });

  describe('Loading', () => {
    it('should fetch typical details on first load', () => {
      // Arrange
      component.isDataLoaded.set(false);
      fixture.detectChanges();

      // Act
      auditTrailExpandedRowDetailsSubject.next([]);

      // Assert
      expect(mockEstimateTakeoffFacade.getTypicalLineItemsDetails).toHaveBeenCalledWith(
        mockEstimateId,
        mockTypicalHeaderId
      );
      expect(component.isDataLoaded()).toBe(false);
    });

    it('should re-fetch typical details when details were updated and set loaded state to false', () => {
      // Arrange
      component.isDataLoaded.set(true);
      fixture.detectChanges();

      // Act
      const mockTypicalRowDetails = {
        parentLineItemId: mockTypicalHeaderId,
        rowUpdated: true,
        lineItems: [
          {
            id: 'line-1',
            itemDescription: 'Item 1',
          },
        ],
      };
      auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);

      // Assert
      expect(mockEstimateTakeoffFacade.getTypicalLineItemsDetails).toHaveBeenCalledWith(
        mockEstimateId,
        mockTypicalHeaderId
      );
      expect(component.isDataLoaded()).toBe(false);
    });

    it('should update the details grid and set loaded state to true when details received', () => {
      // Arrange
      component.isDataLoaded.set(false);
      fixture.detectChanges();
      component.typicalDetailGrid = {
        dxGrid: { instance: { refresh: jest.fn() } },
      } as any;
      // Act
      const mockTypicalRowDetails = {
        parentLineItemId: mockTypicalHeaderId,
        rowUpdated: false,
        lineItems: [
          {
            id: 'line-1',
            itemDescription: 'Item 1',
          },
        ],
      };
      auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);

      // Assert
      expect(mockEstimateTakeoffFacade.getTypicalLineItemsDetails).not.toHaveBeenCalled();
      expect(component.gridOptions.dataSource).toEqual(mockTypicalRowDetails.lineItems);
      expect(component.typicalDetailGrid.dxGrid.instance.refresh).toHaveBeenCalled();
      expect(component.isDataLoaded()).toBe(true);
    });
  });

  describe('ngOnDestroy', () => {
    it('should unsubscribe', () => {
      fixture.detectChanges;
      jest.spyOn(component.unsubscribe$, 'next');

      component.ngOnDestroy();

      expect(component.unsubscribe$.next).toHaveBeenCalled();
    });
  });

  describe('No Data Text', () => {
    it('should set grid height and call replaceNoDataElement when there are no items', () => {
      fixture.detectChanges();
      component.hasItems = false;
      component.typicalDetailGrid = { dxGrid: { instance: {} } } as any;

      component.onContentReady({});

      expect(component.gridOptions.height).toBe(300);
      expect(mockGridHelperService.replaceNoDataElement).toHaveBeenCalledWith(
        component.typicalDetailGrid.dxGrid.instance,
        expect.any(ViewContainerRef),
        component.noItemsTemplate
      );
    });

    it('should NOT set grid height and call replaceNoDataElement when there are items', fakeAsync(() => {
      fixture.detectChanges();
      component.hasItems = false;
      component.typicalDetailGrid = { dxGrid: { instance: { refresh: () => {} } } } as any;
      component.gridOptions.height = 600;
      const mockTypicalRowDetails = {
        parentLineItemId: mockTypicalHeaderId,
        rowUpdated: false,
        lineItems: [
          {
            id: 'line-1',
            itemDescription: 'Item 1',
            metadata: { createdDate: new Date() },
          },
        ],
      };
      auditTrailExpandedRowDetailsSubject.next([mockTypicalRowDetails]);
      tick(100);

      component.onContentReady({});

      expect(mockGridHelperService.replaceNoDataElement).not.toHaveBeenCalled();
      expect(component.gridOptions.height).toBe(600);
    }));
  });

  describe('onRowUpdating', () => {
    it('should NOT call updateLineItemsQuantities when neither count nor length are updating', () => {
      fixture.detectChanges();
      const event = {
        newData: { catalogNumber: 'ABC123' },
        key: '1',
      };
      component.gridOptions.onRowUpdating(event as any);

      expect(mockEstimateTakeoffFacade.updateLineItemsQuantities).not.toHaveBeenCalled();
    });

    it('should call updateLineItemsQuantities when a new count is set', () => {
      fixture.detectChanges();
      const event = {
        newData: { count: 20 },
        key: '1',
      } as any;

      component.gridOptions.onRowUpdating(event);

      expect(mockEstimateTakeoffFacade.updateLineItemsQuantities).toHaveBeenCalledWith([{ itemId: '1', count: 20 }]);
    });

    it('should call updateLineItemsQuantities when a new length is set', () => {
      fixture.detectChanges();
      const event = {
        newData: { length: 30 },
        key: '1',
      } as any;

      component.gridOptions.onRowUpdating(event);

      expect(mockEstimateTakeoffFacade.updateLineItemsQuantities).toHaveBeenCalledWith([{ itemId: '1', length: 30 }]);
    });
  });
});
