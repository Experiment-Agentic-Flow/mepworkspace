import { TestBed } from '@angular/core/testing';
import { EstimateCloseoutQuotesComponent } from './estimate-closeout-quotes.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid from 'devextreme/ui/data_grid';
import { DxDataGridComponent } from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { CloseoutQuote, CloseoutQuotesFacade, CustomStoreProviderService } from '@hcworkspace/hcui/closeout/data-access';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal, provideZoneChangeDetection, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import CustomStore from 'devextreme/data/custom_store';
import { of, Subject } from 'rxjs';
import { ContactsApi } from '@hcworkspace/shared-platform-mep-contacts-api';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import DataSource from 'devextreme/data/data_source';
import { OperationToastService } from '@hcworkspace/hcui/closeout/feature';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { Router } from '@angular/router';

@Component({
  selector: 'mep-contacts-panel',
  template: ''
})
class MockContactsPanelComponent {
  @Input() width: number;
  @Input() isPanelOpen: boolean;
  @Input() isSpinnerVisible: boolean;
  @Input() selectedContact: any;
  @Output() closeContactsPanel = new EventEmitter<void>();
  @Output() saveContact = new EventEmitter<any>();

  reset = jest.fn();
}

var pushMock;

describe('EstimateCloseoutQuotesComponent', () => {

  beforeEach(() => {
    const translocoServiceStub =
    {
      translate() {
        return <any>'caption';
      },
      config: { reRenderOnLangChange: false },
      langChanges$: of('en'),
      events$: of({}),
      load: jest.fn().mockReturnValue(of({})),
      _loadDependencies: jest.fn().mockReturnValue(of({}))
    };

    const featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    const router: Router = {
      navigate: () => {},
    } as any;

    const estimateCloseoutQuotesGridConfig = MockService(EstimateCloseoutQuotesGridConfig, {
      options: {
        columns: [],
        scrolling: { showScrollbar: 'onHover' },
        remoteOperations: false,
        editing: { mode: 'cell' },
        paging: { pageSize: 100 },
        height: '100%',
        width: '100%',
        toolbarOptions: {
          visible: true,
        }
      },
    } as any);


    const storeMock = new CustomStore();
    pushMock = jest.fn();
    storeMock.push = pushMock;
    const customStoreProviderService = MockService(CustomStoreProviderService, {
      createCustomStore: jest.fn().mockReturnValue(storeMock),
    });

    const estimateApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimateId'),
    });

    const facadeStub = MockService(CloseoutQuotesFacade, {
      quoteCreated: jest.fn(),
      quoteCreatedSuccess$: of(null),
      quoteCostUpdatedSuccess$: new Subject<{quoteId: string; cost: number; netCost: number; quoteTotal: number; }>(),
      quoteMarkupUpdatedSuccess$: new Subject<{quoteId: string; markup:number; netCost: number; quoteTotal: number; }>(),
      quoteOverheadUpdatedSuccess$: new Subject<{quoteId: string; overhead:number; netCost: number; quoteTotal: number; }>(),
      quoteCostAdjustmentUpdatedSuccess$: new Subject<{quoteId: string; costAdjPercent:number; costAdjAmount:number; netCost: number; quoteTotal: number; }>(),
      quoteTaxUpdatedSuccess$: new Subject<{quoteId: string; tax:number; netCost: number; quoteTotal: number; }>(),
      quoteDeletedSuccess$: new Subject<{quoteId: string;}>(),
      quoteDeletedFailure$: new Subject<{quoteId: string;}>(),
      quoteUpdatedFailure$: new Subject<{quoteId: string;}>(),
    });

    const contactsApi = MockService(ContactsApi, {
      isBusy$: of(false),
      isPanelOpen$: of(false),
      isPanelOpen: signal(false),
      closePanel: jest.fn(),
      saveContact: jest.fn(),
    });

    const operationToastServiceStub = MockService(OperationToastService, {
      toastOnOperationFailure: jest.fn(),
    });

    TestBed.configureTestingModule({
      declarations: [
        EstimateCloseoutQuotesComponent,
        MockComponent(MEPGridComponent),
        MockContactsPanelComponent
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimateCloseoutQuotesGridConfig, useValue: estimateCloseoutQuotesGridConfig },
        { provide: CustomStoreProviderService, useFactory: () => customStoreProviderService },
        { provide: EstimatesApi, useFactory: () => estimateApi },
        { provide: CloseoutQuotesFacade, useValue: facadeStub },
        { provide: OperationToastService, useValue: operationToastServiceStub },
        { provide: ContactsApi, useValue: contactsApi },{
          provide: TranslocoLocaleService,
          useValue: {
            getLocale() { return 'en-US' },
            setLocale() {},
          }
        },
        provideZoneChangeDetection(),
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: Router, useFactory: () => router }
      ],
    })
    .overrideComponent(EstimateCloseoutQuotesComponent, {
      set: {
        providers: [
          {
            provide: CustomStoreProviderService,
            useFactory: () => customStoreProviderService,
          },
        ],
      },
    }).compileComponents();
  });

  function getMockDxDataGrid() {
    return {
      instance: MockService(dxDataGrid, {
        addRow: jest.fn(),
      }),
    } as DxDataGridComponent;
  }

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
    const component = fixture.componentInstance;

    expect(component).toBeTruthy();
  });

  describe('constructor', () => {
    it('should subscribe to closeoutQuotesFacade.quoteCostUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const facade = TestBed.inject(CloseoutQuotesFacade);

      (facade.quoteCostUpdatedSuccess$ as Subject<{quoteId: string; cost: number; netCost: number; quoteTotal: number; }>).next({
        quoteId: 'quoteId',
        cost: 100,
        netCost: 110,
        quoteTotal: 110,
      });

      expect(pushMock).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          cost: 100,
          netCost: 110,
          total: 110
        }
      }]);
    });

    describe('quoteCreatedSuccess$ subscription', () => {
      let closeoutQuotesFacade: CloseoutQuotesFacade;
      let dataSourceMock: DataSource;
      let reloadSpy: jest.SpyInstance;
      let itemsSpy: jest.SpyInstance;
      let subject: Subject<any>;

      beforeEach(() => {
        closeoutQuotesFacade = TestBed.inject(CloseoutQuotesFacade);
        dataSourceMock = new DataSource({
          store: new CustomStore()
        });
        reloadSpy = jest.spyOn(dataSourceMock, 'reload').mockImplementation(() => Promise.resolve());
        subject = new Subject<any>();
        closeoutQuotesFacade.quoteCreatedSuccess$ = subject.asObservable();
      });

      it('should reload the grid when the item count is 0', () => {
        // Mock that items() returns an empty array (count = 0)
        itemsSpy = jest.spyOn(dataSourceMock, 'items').mockReturnValue([]);

        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.gridOptions.dataSource = dataSourceMock;

        // Trigger quote created success
        subject.next({} as any);

        expect(itemsSpy).toHaveBeenCalled();
        expect(reloadSpy).toHaveBeenCalled();
      });

      it('should not reload the grid when the item count is greater than 0', () => {
        // Mock that items() returns array with items (count > 0)
        itemsSpy = jest.spyOn(dataSourceMock, 'items').mockReturnValue([{}, {}]);

        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.gridOptions.dataSource = dataSourceMock;

        // Trigger quote created success
        subject.next({} as any);

        expect(itemsSpy).toHaveBeenCalled();
        expect(reloadSpy).not.toHaveBeenCalled();
      });

      it('should handle null or undefined data sources gracefully', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        // Set dataSource to undefined
        component.gridOptions.dataSource = undefined;

        // This shouldn't throw an error
        subject.next({} as any);

        expect(reloadSpy).not.toHaveBeenCalled();
      });
    });

    it('should subscribe to closeoutQuotesFacade.quoteCostAdjustmentUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const facade = TestBed.inject(CloseoutQuotesFacade);

      (facade.quoteCostAdjustmentUpdatedSuccess$ as Subject<{quoteId: string; costAdjPercent:number; costAdjAmount:number; netCost: number; quoteTotal: number; }>).next({
        quoteId: 'quoteId',
        costAdjPercent: 10,
        costAdjAmount: 20,
        netCost: 120,
        quoteTotal: 120
      });

      expect(pushMock).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          costAdjPercent: 10,
          costAdjAmount: 20,
          netCost: 120,
          total: 120
        }
      }]);
    });

     it('should subscribe to closeoutQuotesFacade.quoteTaxUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const facade = TestBed.inject(CloseoutQuotesFacade);

      (facade.quoteTaxUpdatedSuccess$ as Subject<{quoteId: string; tax:number; netCost: number; quoteTotal: number; }>).next({
        quoteId: 'quoteId',
        tax: 10,
        netCost: 100,
        quoteTotal: 110
      });

      expect(pushMock).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          tax: 10,
          netCost: 100,
          total: 110
        }
      }]);
    });

    it('should subscribe to closeoutQuotesFacade.quoteMarkupUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const facade = TestBed.inject(CloseoutQuotesFacade);

      (facade.quoteMarkupUpdatedSuccess$ as Subject<{quoteId: string; markup:number; netCost: number; quoteTotal: number; }>).next({
        quoteId: 'quoteId',
        markup: 20,
        netCost: 100,
        quoteTotal: 120
      });

      expect(pushMock).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          markup: 20,
          netCost: 100,
          total: 120
        }
      }]);
    });

    it('should subscribe to closeoutQuotesFacade.quoteOverheadUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const facade = TestBed.inject(CloseoutQuotesFacade);

      (facade.quoteOverheadUpdatedSuccess$ as Subject<{quoteId: string; overhead:number; netCost: number; quoteTotal: number; }>).next({
        quoteId: 'quoteId',
        overhead: 20,
        netCost: 100,
        quoteTotal: 120
      });

      expect(pushMock).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          overhead: 20,
          netCost: 100,
          total: 120
        }
      }]);
    });
  });

  describe('Grid datasource', () => {
    it('should set the dataSource to a CustomStore configured with the current estimateId', () => {
      const customStoreProviderService = TestBed.inject(CustomStoreProviderService);
      let capturedEstimateIdValue: string;
      jest.spyOn(customStoreProviderService, 'createCustomStore').mockImplementation((estimateId: string) => {
        capturedEstimateIdValue = estimateId;
        return new CustomStore();
      });

      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      expect(customStoreProviderService.createCustomStore).toHaveBeenCalled();
      expect(capturedEstimateIdValue).toEqual('estimateId');
      expect(component.gridOptions.dataSource).toBeInstanceOf(DataSource);
    });
  });

  describe('ngOnInit', () => {
    it('should call configureGridOptions', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.gridOptions.height).toEqual('100%');
      expect(component.gridOptions.width).toEqual('100%');
      expect(component.gridOptions.toolbarOptions.items[0].template).toEqual('deleteAction');
      expect(component.gridOptions.toolbarOptions.items[2].template).toEqual('createAction');
    });

    it('should call facade to start signalR connection', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const facade = TestBed.inject(CloseoutQuotesFacade);
      jest.spyOn(facade, 'startQuotesSignalR');
      component.ngOnInit();
      expect(facade.startQuotesSignalR).toHaveBeenCalledWith('estimateId');
    });

    it('should initialize contacts panel', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const contactsApi = TestBed.inject(ContactsApi);

      component.ngOnInit();

      expect(component.isContactsPanelVisible$).toBe(contactsApi.isPanelOpen$);
      expect(component.isContactsSpinnerVisible$).toBe(contactsApi.isBusy$);
      expect(component.selectedContactForPanel).toBeDefined();
      expect(component.selectedContactForPanel.id).toBe('');
    });
  });

  describe('New row', () => {
    it('should add a new row when the add quote button is clicked', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.gridOptions.toolbarOptions.items.find((item) => item.id === 'createQuote').itemClicked({});

      expect(component.mepGrid.dxGrid.instance.addRow).toHaveBeenCalled();
    });

    it('should populate the new row with default data', async () => {
      const defaultNewRow = {
        id: null,
        estimateId: 'estimateId',
        description: null,
        supplier: null,
        cost: null,
        costAdjPercent: null,
        costAdjAmount: null,
        netCost: null,
        tax: null,
        overhead: null,
        markup: null,
        total: null
      } as CloseoutQuote;

      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      const newRowArgs: { data: PromiseLike<any> } = { data: null };
      component.gridOptions.onInitNewRow(newRowArgs as any);
      const newRowData = await newRowArgs.data;

      expect(newRowData).toEqual(defaultNewRow);
    });
  });

  describe('onEditorPreparing', () => {
    it('should set focusedCell and onValueChanged in editorOptions', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();
      component.gridDisabled = true;

      const editorPreparingEvent = {
        dataField: 'cost',
        parentType: 'dataRow',
        row: {
          isNewRow: true,
          data: { id: 'id' }
        },
        editorOptions: {
          onValueChanged: jest.fn()
        }
      };

      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.mepGrid.dxGrid.instance.saveEditData = jest.fn();
      component.mepGrid.dxGrid.instance.repaint = jest.fn();
      component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([]);
      component.gridOptions.onEditorPreparing(editorPreparingEvent);

      jest.spyOn(component.mepGrid.dxGrid.instance, 'saveEditData').mockResolvedValue();
      jest.spyOn(component.mepGrid.dxGrid.instance, 'repaint');

      editorPreparingEvent.editorOptions.onValueChanged({ value: 100 });

      expect(component.focusedCell).toEqual({ rowKey: 'id', dataField: 'cost' });
      expect(component.mepGrid.dxGrid.instance.saveEditData).toHaveBeenCalled();
      //expect(component.mepGrid.dxGrid.instance.repaint).toHaveBeenCalled();
    });

    describe('onKeyDown handler', () => {
      it('should assign an onKeyDown handler to editorOptions for new rows in a dataRow context', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

        // Act
        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Assert
        expect((editorPreparingEvent.editorOptions as any).onKeyDown).toBeDefined();

        fixture.destroy();
      });

      it('should capture Enter event and call stopPropagation and preventDefault when data has negative values', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const mockEnterEvent = { key: 'Enter', stopPropagation: jest.fn(), preventDefault: jest.fn() };
        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: -5 } },
        ]);

        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Act — press Enter, then trigger value change with a negative cost
        (editorPreparingEvent.editorOptions as any).onKeyDown({ event: mockEnterEvent });
        editorPreparingEvent.editorOptions.onValueChanged({ value: -5 });

        // Assert
        expect(mockEnterEvent.stopPropagation).toHaveBeenCalled();
        expect(mockEnterEvent.preventDefault).toHaveBeenCalled();
        expect(component.mepGrid.dxGrid.instance.saveEditData).not.toHaveBeenCalled();

        fixture.destroy();
      });

      it('should not call stopPropagation or preventDefault when a non-Enter key was pressed before a negative value change', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const mockTabEvent = { key: 'Tab', stopPropagation: jest.fn(), preventDefault: jest.fn() };
        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: -5 } },
        ]);

        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Act — press Tab (non-Enter), then trigger value change with a negative value
        (editorPreparingEvent.editorOptions as any).onKeyDown({ event: mockTabEvent });
        editorPreparingEvent.editorOptions.onValueChanged({ value: -5 });

        // Assert — Tab event is untouched; save still blocked by negative value
        expect(mockTabEvent.stopPropagation).not.toHaveBeenCalled();
        expect(mockTabEvent.preventDefault).not.toHaveBeenCalled();
        expect(component.mepGrid.dxGrid.instance.saveEditData).not.toHaveBeenCalled();

        fixture.destroy();
      });

      it('should call the original onKeyDown handler when one was already set', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const originalKeyDown = jest.fn();
        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn(), onKeyDown: originalKeyDown },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        const keyEvent = { event: { key: 'a', shiftKey: false, preventDefault: jest.fn() } };

        // Act
        (editorPreparingEvent.editorOptions as any).onKeyDown(keyEvent);

        // Assert
        expect(originalKeyDown).toHaveBeenCalledWith(keyEvent);

        fixture.destroy();
      });

      describe('Tab key cell looping on new rows', () => {
        function buildEventForField(component, dataField: string, rowIndex = 0) {
          return {
            dataField,
            parentType: 'dataRow',
            row: { isNewRow: true, data: { id: 'row1' }, rowIndex },
            editorOptions: { onValueChanged: jest.fn() },
          };
        }

        it('should loop Tab forward from the last field (markup) to the first field (description)', () => {
          // Arrange
          const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
          const component = fixture.componentInstance;
          component.ngOnInit();

          const event = buildEventForField(component, 'markup', 2);
          component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
          component.mepGrid.dxGrid.instance.editCell = jest.fn();
          component.gridOptions.onEditorPreparing(event);

          const tabEvent = { event: { key: 'Tab', shiftKey: false, preventDefault: jest.fn() } };

          // Act
          (event.editorOptions as any).onKeyDown(tabEvent);

          // Assert
          expect(tabEvent.event.preventDefault).toHaveBeenCalled();
          expect(component.mepGrid.dxGrid.instance.editCell).toHaveBeenCalledWith(2, 'description');

          fixture.destroy();
        });

        it('should loop Shift+Tab backward from the first field (description) to the last field (markup)', () => {
          // Arrange
          const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
          const component = fixture.componentInstance;
          component.ngOnInit();

          const event = buildEventForField(component, 'description', 3);
          component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
          component.mepGrid.dxGrid.instance.editCell = jest.fn();
          component.gridOptions.onEditorPreparing(event);

          const shiftTabEvent = { event: { key: 'Tab', shiftKey: true, preventDefault: jest.fn() } };

          // Act
          (event.editorOptions as any).onKeyDown(shiftTabEvent);

          // Assert
          expect(shiftTabEvent.event.preventDefault).toHaveBeenCalled();
          expect(component.mepGrid.dxGrid.instance.editCell).toHaveBeenCalledWith(3, 'markup');

          fixture.destroy();
        });

        it('should not call editCell when Tab is pressed on a non-boundary field', () => {
          // Arrange
          const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
          const component = fixture.componentInstance;
          component.ngOnInit();

          const event = buildEventForField(component, 'cost', 1);
          component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
          component.mepGrid.dxGrid.instance.editCell = jest.fn();
          component.gridOptions.onEditorPreparing(event);

          const tabEvent = { event: { key: 'Tab', shiftKey: false, preventDefault: jest.fn() } };

          // Act
          (event.editorOptions as any).onKeyDown(tabEvent);

          // Assert
          expect(tabEvent.event.preventDefault).not.toHaveBeenCalled();
          expect(component.mepGrid.dxGrid.instance.editCell).not.toHaveBeenCalled();

          fixture.destroy();
        });

        it('should not call editCell when Shift+Tab is pressed on a non-boundary field', () => {
          // Arrange
          const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
          const component = fixture.componentInstance;
          component.ngOnInit();

          const event = buildEventForField(component, 'cost', 1);
          component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
          component.mepGrid.dxGrid.instance.editCell = jest.fn();
          component.gridOptions.onEditorPreparing(event);

          const shiftTabEvent = { event: { key: 'Tab', shiftKey: true, preventDefault: jest.fn() } };

          // Act
          (event.editorOptions as any).onKeyDown(shiftTabEvent);

          // Assert
          expect(shiftTabEvent.event.preventDefault).not.toHaveBeenCalled();
          expect(component.mepGrid.dxGrid.instance.editCell).not.toHaveBeenCalled();

          fixture.destroy();
        });

        it('should not call editCell when Tab is pressed on the last field but row is not a new row', () => {
          // Arrange
          const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
          const component = fixture.componentInstance;
          component.ngOnInit();

          // Simulate an existing row (isNewRow: false) — onKeyDown block is not entered, so handler is not set
          const event = {
            dataField: 'markup',
            parentType: 'dataRow',
            row: { isNewRow: false, data: { id: 'row1' }, rowIndex: 0 },
            editorOptions: { onValueChanged: jest.fn() },
          };

          component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
          component.mepGrid.dxGrid.instance.editCell = jest.fn();
          component.gridOptions.onEditorPreparing(event);

          // Assert — handler was never assigned for existing rows
          expect((event.editorOptions as any).onKeyDown).toBeUndefined();
          expect(component.mepGrid.dxGrid.instance.editCell).not.toHaveBeenCalled();

          fixture.destroy();
        });
      });
    });

    describe('negative value validation', () => {
      it('should not call saveEditData when a new row has negative values and no Enter event is pending', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: -1 } },
        ]);

        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Act — no key press, trigger value change directly
        editorPreparingEvent.editorOptions.onValueChanged({ value: -1 });

        // Assert
        expect(component.mepGrid.dxGrid.instance.saveEditData).not.toHaveBeenCalled();

        fixture.destroy();
      });

      it('should call saveEditData when all validated field values are non-negative', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.repaint = jest.fn();
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: 100, tax: 5, overhead: 10, markup: 2, costAdjPercent: 0, costAdjAmount: 0 } },
        ]);

        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Act
        editorPreparingEvent.editorOptions.onValueChanged({ value: 100 });

        // Assert
        expect(component.mepGrid.dxGrid.instance.saveEditData).toHaveBeenCalled();

        fixture.destroy();
      });

      it('should not block save for zero values in the validated fields', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.repaint = jest.fn();
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: 0, tax: 0, overhead: 0, markup: 0, costAdjPercent: 0, costAdjAmount: 0 } },
        ]);

        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Act
        editorPreparingEvent.editorOptions.onValueChanged({ value: 0 });

        // Assert — zero is not negative; save should proceed
        expect(component.mepGrid.dxGrid.instance.saveEditData).toHaveBeenCalled();

        fixture.destroy();
      });

      it('should not block save when only non-validated fields contain negative-like values', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const editorPreparingEvent = {
          dataField: 'description',
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.repaint = jest.fn();
        // All validated numeric fields are positive/null; description (not validated) is irrelevant
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: 100, description: 'test' } },
        ]);

        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Act
        editorPreparingEvent.editorOptions.onValueChanged({ value: 'test' });

        // Assert
        expect(component.mepGrid.dxGrid.instance.saveEditData).toHaveBeenCalled();

        fixture.destroy();
      });
    });

    describe('onKeyDown Enter — negative value already on row', () => {
      function buildEvent(component, dataField = 'cost') {
        return {
          dataField,
          parentType: 'dataRow',
          row: { isNewRow: true, data: { id: 'row1' }, rowIndex: 0 },
          editorOptions: { onValueChanged: jest.fn() },
        };
      }

      it('should call stopPropagation and preventDefault on Enter when row already has a negative cost', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const event = buildEvent(component);
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: -10 } },
        ]);
        component.gridOptions.onEditorPreparing(event);

        const enterEvent = { key: 'Enter', stopPropagation: jest.fn(), preventDefault: jest.fn() };

        // Act
        (event.editorOptions as any).onKeyDown({ event: enterEvent });

        // Assert — blocked immediately in onKeyDown; onValueChanged never called
        expect(enterEvent.stopPropagation).toHaveBeenCalled();
        expect(enterEvent.preventDefault).toHaveBeenCalled();
        expect(component.mepGrid.dxGrid.instance.saveEditData).not.toHaveBeenCalled();

        fixture.destroy();
      });

      it('should not block Enter when all validated fields are non-negative', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const event = buildEvent(component);
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: 100, costAdjPercent: 5, costAdjAmount: 10, tax: 2, overhead: 3, markup: 4 } },
        ]);
        component.gridOptions.onEditorPreparing(event);

        const enterEvent = { key: 'Enter', stopPropagation: jest.fn(), preventDefault: jest.fn() };

        // Act
        (event.editorOptions as any).onKeyDown({ event: enterEvent });

        // Assert — Enter is not blocked; pendingEnterEvent is set for onValueChanged
        expect(enterEvent.stopPropagation).not.toHaveBeenCalled();
        expect(enterEvent.preventDefault).not.toHaveBeenCalled();

        fixture.destroy();
      });

      it('should not block Enter when no new row is found in visible rows', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const event = buildEvent(component);
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([]);
        component.gridOptions.onEditorPreparing(event);

        const enterEvent = { key: 'Enter', stopPropagation: jest.fn(), preventDefault: jest.fn() };

        // Act
        (event.editorOptions as any).onKeyDown({ event: enterEvent });

        // Assert
        expect(enterEvent.stopPropagation).not.toHaveBeenCalled();
        expect(enterEvent.preventDefault).not.toHaveBeenCalled();

        fixture.destroy();
      });

      it.each([
        ['costAdjPercent', { costAdjPercent: -1 }],
        ['costAdjAmount',  { costAdjAmount: -0.01 }],
        ['tax',            { tax: -5 }],
        ['overhead',       { overhead: -100 }],
        ['markup',         { markup: -2 }],
      ])('should block Enter when %s is negative', (dataField, rowData) => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const event = buildEvent(component, dataField);
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.saveEditData = jest.fn().mockResolvedValue(undefined);
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: rowData },
        ]);
        component.gridOptions.onEditorPreparing(event);

        const enterEvent = { key: 'Enter', stopPropagation: jest.fn(), preventDefault: jest.fn() };

        // Act
        (event.editorOptions as any).onKeyDown({ event: enterEvent });

        // Assert
        expect(enterEvent.stopPropagation).toHaveBeenCalled();
        expect(enterEvent.preventDefault).toHaveBeenCalled();

        fixture.destroy();
      });

      it('should not block Enter for null values on validated fields', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const event = buildEvent(component);
        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
        component.mepGrid.dxGrid.instance.getVisibleRows = jest.fn().mockReturnValue([
          { isNewRow: true, data: { cost: null, costAdjPercent: null, costAdjAmount: null, tax: null, overhead: null, markup: null } },
        ]);
        component.gridOptions.onEditorPreparing(event);

        const enterEvent = { key: 'Enter', stopPropagation: jest.fn(), preventDefault: jest.fn() };

        // Act
        (event.editorOptions as any).onKeyDown({ event: enterEvent });

        // Assert — null is not a number, so not treated as negative
        expect(enterEvent.stopPropagation).not.toHaveBeenCalled();
        expect(enterEvent.preventDefault).not.toHaveBeenCalled();

        fixture.destroy();
      });
    });

    describe('when row is not a new row', () => {
      it('should not set focusedCell or onKeyDown when row is not a new row', () => {
        // Arrange
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        component.ngOnInit();

        const editorPreparingEvent = {
          dataField: 'cost',
          parentType: 'dataRow',
          row: { isNewRow: false, data: { id: 'row1' } },
          editorOptions: { onValueChanged: jest.fn() },
        };

        component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;

        // Act
        component.gridOptions.onEditorPreparing(editorPreparingEvent);

        // Assert
        expect(component.focusedCell).toBeUndefined();
        expect((editorPreparingEvent.editorOptions as any).onKeyDown).toBeUndefined();

        fixture.destroy();
      });
    });
  });

  describe('onContentReady', () => {
    it('should call editCell on grid instance if focusedCell is defined', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();
      jest.spyOn(component.gridOptions.dataSource as DataSource, 'items').mockReturnValue([{ id: 'key' }]);

      component.mepGrid = { dxGrid: getMockDxDataGrid() } as any;
      component.mepGrid.dxGrid.instance.getRowIndexByKey = jest.fn();
      component.mepGrid.dxGrid.instance.editCell = jest.fn();
      jest.spyOn(component.mepGrid.dxGrid.instance, 'getRowIndexByKey').mockReturnValue(5);
      jest.spyOn(component.mepGrid.dxGrid.instance, 'editCell');

      component.focusedCell = { rowKey: 'key', dataField: 'costAdjPercent' };
      component.gridOptions.onContentReady(<any>{});

      expect(component.mepGrid.dxGrid.instance.editCell).toHaveBeenCalledWith(5, 'costAdjPercent');
    });
  });

  describe('No data infographic', () => {
    it('should be configured within gridOptions', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);

      setTimeout(() => {
        const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).injector.get(MEPGridComponent);
        expect(mepGrid.gridOptions.noDataInfoGraphic.imageSrc).toEqual(``);
        expect(mepGrid.gridOptions.noDataInfoGraphic.title).toEqual(`closeoutFeature.quotesGrid.noQuotesPlaceholderTitle`);
        expect(mepGrid.gridOptions.noDataInfoGraphic.message).toEqual(`closeoutFeature.quotesGrid.noQuotesPlaceholderMessage`);
        expect(mepGrid.gridOptions.noDataInfoGraphic.showOnlyOnInitialLoad).toBeFalsy();
      }, 0);
    });
  });

  describe('Constructor effect', () => {
    it('should update gridDisabled when contactsApi.isPanelOpen changes', () => {
      const contactsApi = TestBed.inject(ContactsApi);
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      // Initially set to false in the mock
      expect(component.gridDisabled).toBeFalsy();

      jest.spyOn(contactsApi, 'isPanelOpen').mockReturnValue(true);

      fixture.detectChanges();

      expect(component.gridDisabled).toBeTruthy();
    });
  });

  describe('onCloseContactsPanel', () => {
    it('should call contactsApi.closePanel', () => {
      const contactsApi = TestBed.inject(ContactsApi);
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.onCloseContactsPanel();

      expect(contactsApi.closePanel).toHaveBeenCalled();
    });
  });

  describe('initContactsPanel', () => {
    it('should properly initialize contacts panel properties', () => {
      const contactsApi = TestBed.inject(ContactsApi);
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      const resetContactsPanel = {
        id: '',
        firstName: '',
        lastName: '',
        email: '',
        phoneNumber: '',
        company: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        stateProvince: '',
        postalCode: '',
        country: '',
      };

      component.ngOnInit();

      expect(component.isContactsPanelVisible$).toBe(contactsApi.isPanelOpen$);
      expect(component.isContactsSpinnerVisible$).toBe(contactsApi.isBusy$);

      expect(component.selectedContactForPanel).toBeDefined();
      expect(component.selectedContactForPanel).toEqual(resetContactsPanel);
    });
  });

  describe('onSaveContact', () => {
    it('should call contactsApi.saveContact and reset the panel', () => {
      const contactsApi = TestBed.inject(ContactsApi);
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      jest.useFakeTimers();

      // Find the MockContactsPanelComponent instance
      fixture.detectChanges();
      const contactsPanelDebugEl = fixture.debugElement.query(By.directive(MockContactsPanelComponent));
      const contactsPanelInstance = contactsPanelDebugEl ? contactsPanelDebugEl.componentInstance : null;
      component.contactsPanel = contactsPanelInstance || { reset: jest.fn() } as any;

      const mockContact: Contact = {
        id: 'testId',
        firstName: 'Test',
        lastName: 'User',
        email: 'test@example.com',
        phoneNumber: '123-456-7890',
        company: 'Test Company',
        addressLine1: '123 Test St',
        addressLine2: '',
        city: 'Test City',
        stateProvince: 'Test State',
        postalCode: '12345',
        country: 'Test Country'
      };

      component.onSaveContact(mockContact);

      expect(contactsApi.saveContact).toHaveBeenCalledWith(mockContact);

      jest.advanceTimersByTime(100);

      expect(component.contactsPanel.reset).toHaveBeenCalled();
      expect(component.selectedContactForPanel.id).toBe('');
      expect(component.selectedContactForPanel.firstName).toBe('');

      jest.useRealTimers();
    });
  });

  describe('ngOnDestroy', () => {
    it('should call disconnectQuotesSignalR on the facade', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const facade = TestBed.inject(CloseoutQuotesFacade);
      jest.spyOn(facade, 'disconnectQuotesSignalR');

      component.ngOnDestroy();

      expect(facade.disconnectQuotesSignalR).toHaveBeenCalledWith('estimateId');
    });
  });

  describe('onGridApiReady', () => {
    it('should set the mepGridApi property', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const mockGridApi = { isNewRowActive: jest.fn() };

      component.onGridApiReady(mockGridApi);

      expect((component as any).mepGridApi).toBe(mockGridApi);
    });
  });

  describe('onSelectionChanged', () => {
    it('should update selectedQuoteId when rows are selected', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
      component.onGridApiReady(mockGridApi);

      component.ngOnInit();

      const onSelectionChanged = component.gridOptions.onSelectionChanged;

      const mockEvent = {
        component: {},
        element: {},
        selectedRowKeys: ['quote123'],
        selectedRowsData: [{}],
        currentSelectedRowKeys: ['quote123'],
        currentDeselectedRowKeys: []
      };
      onSelectionChanged(mockEvent as any);

      expect((component as any).selectedQuoteId()).toBe('quote123');
    });

    it('should set selectedQuoteId to null when no rows are selected', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
      component.onGridApiReady(mockGridApi);

      component.ngOnInit();

      const onSelectionChanged = component.gridOptions.onSelectionChanged;

      const mockSelectEvent = {
        component: {},
        element: {},
        selectedRowKeys: ['quote123'],
        selectedRowsData: [{}],
        currentSelectedRowKeys: ['quote123'],
        currentDeselectedRowKeys: []
      };
      onSelectionChanged(mockSelectEvent as any);

      expect((component as any).selectedQuoteId()).toBe('quote123');

      const mockDeselectEvent = {
        component: {},
        element: {},
        selectedRowKeys: [],
        selectedRowsData: [],
        currentSelectedRowKeys: [],
        currentDeselectedRowKeys: ['quote123']
      };
      onSelectionChanged(mockDeselectEvent as any);

      expect((component as any).selectedQuoteId()).toBeNull();
    });
  });

  describe('createSelectionOptions', () => {
    it('should configure grid selection options correctly', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      component.ngOnInit();

      expect(component.gridOptions.selection).toBeDefined();
      expect(component.gridOptions.selection.mode).toBeDefined();
      expect(component.gridOptions.selection.showCheckBoxesMode).toBeDefined();
    });
  });

  describe('onDeleteQuoteClicked', () => {
    it('should cancel edit data when a new row is active', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(true) };
      component.onGridApiReady(mockGridApi);

      component.mepGrid = {
        dxGrid: {
          instance: {
            cancelEditData: jest.fn(),
            deleteRow: jest.fn(),
            getRowIndexByKey: jest.fn()
          }
        }
      } as any;

      component.ngOnInit();

      const onDeleteQuoteClicked = (component as any).onDeleteQuoteClicked.bind(component);
      onDeleteQuoteClicked();

      expect(component.mepGrid.dxGrid.instance.cancelEditData).toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.deleteRow).not.toHaveBeenCalled();
    });

    it('should delete the selected row when no new row is active', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;

      const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
      component.onGridApiReady(mockGridApi);

      component.mepGrid = {
        dxGrid: {
          instance: {
            cancelEditData: jest.fn(),
            deleteRow: jest.fn(),
            getRowIndexByKey: jest.fn().mockReturnValue(3)
          }
        }
      } as any;

      component.ngOnInit();

      (component as any).selectedQuoteId.set('quote123');

      const onDeleteQuoteClicked = (component as any).onDeleteQuoteClicked.bind(component);
      onDeleteQuoteClicked();

      expect(component.mepGrid.dxGrid.instance.cancelEditData).not.toHaveBeenCalled();
      expect(component.mepGrid.dxGrid.instance.getRowIndexByKey).toHaveBeenCalledWith('quote123');
      expect(component.mepGrid.dxGrid.instance.deleteRow).toHaveBeenCalledWith(3);
    });
  });

  describe('quoteDeletedSuccess', () => {
    it('should subscribe to closeoutQuotesFacade.quoteDeletedSuccess$ and remove the quote from the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const facade = TestBed.inject(CloseoutQuotesFacade);

      const component = fixture.componentInstance;

      (facade.quoteDeletedSuccess$ as Subject<{quoteId: string}>).next({
        quoteId: 'quoteId'
      });

      expect(pushMock).toHaveBeenCalledWith([{
        type: 'remove',
        key: 'quoteId'
      }]);
    });
  });

  describe('quoteDeletedFailure$ and quoteUpdatedFailure$', () => {
    let fixture;
    let component;
    let facade;
    let dataSourceMock;
    let reloadSpy;
    beforeEach(() => {
      fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      component = fixture.componentInstance;
      facade = TestBed.inject(CloseoutQuotesFacade);

      dataSourceMock = new DataSource({ store: new CustomStore() });
      reloadSpy = jest.spyOn(dataSourceMock, 'reload').mockImplementation(() => Promise.resolve());
      component.gridOptions.dataSource = dataSourceMock;

      component.mepGrid = {
        dxGrid: {
          instance: {
            clearSelection: jest.fn()
          }
        }
      } as any;

      (component as any).selectedQuoteId.set('quoteId');
    });

    it('should clear selection and reload grid on quoteDeletedFailure$', () => {
      (facade.quoteDeletedFailure$ as Subject<any>).next({});
      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
      expect(reloadSpy).toHaveBeenCalled();
      expect((component as any).selectedQuoteId()).toBeNull();
    });

    it('should clear selection and reload grid on quoteUpdatedFailure$', () => {
      (facade.quoteUpdatedFailure$ as Subject<any>).next({});
      expect(component.mepGrid.dxGrid.instance.clearSelection).toHaveBeenCalled();
      expect(reloadSpy).toHaveBeenCalled();
      expect(component.selectedQuoteId()).toBeNull();
    });
  });

  describe('getDeleteToolbarItem', () => {
    describe('isDisabled', () => {
      it('should be disabled when no row is selected and no new row is active', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
        component.onGridApiReady(mockGridApi);

        component.ngOnInit();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        expect(deleteButton.isDisabled()).toBeTruthy();
      });

      it('should be enabled when a row is selected', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
        component.onGridApiReady(mockGridApi);

        component.ngOnInit();

        (component as any).selectedQuoteId.set('quote123');

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        expect(deleteButton.isDisabled()).toBeFalsy();
      });

      it('should be enabled when a new row is active', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(true) };
        component.onGridApiReady(mockGridApi);

        component.ngOnInit();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        expect(deleteButton.isDisabled()).toBeFalsy();
      });
    });

    describe('tooltip', () => {
      it('should show disabled message when no row is selected and no new row is active', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        const translocoService = TestBed.inject(TranslocoService);

        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === 'closeoutFeature.quotesGrid.deleteQuoteDisabled') {
            return 'Delete quote disabled';
          } else if (key === 'closeoutFeature.quotesGrid.deleteQuote') {
            return 'Delete quote';
          }
          return key;
        });

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
        component.onGridApiReady(mockGridApi);

        component.ngOnInit();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        expect(deleteButton.tooltip()).toBe('Delete quote disabled');
      });

      it('should show enabled message when a row is selected', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        const translocoService = TestBed.inject(TranslocoService);

        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === 'closeoutFeature.quotesGrid.deleteQuoteDisabled') {
            return 'Delete quote disabled';
          } else if (key === 'closeoutFeature.quotesGrid.deleteQuote') {
            return 'Delete quote';
          }
          return key;
        });

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
        component.onGridApiReady(mockGridApi);

        component.ngOnInit();

        (component as any).selectedQuoteId.set('quote123');

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        expect(deleteButton.tooltip()).toBe('Delete quote');
      });

      it('should show enabled message when a new row is active', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        const translocoService = TestBed.inject(TranslocoService);

        jest.spyOn(translocoService, 'translate').mockImplementation((key) => {
          if (key === 'closeoutFeature.quotesGrid.deleteQuoteDisabled') {
            return 'Delete quote disabled';
          } else if (key === 'closeoutFeature.quotesGrid.deleteQuote') {
            return 'Delete quote';
          }
          return key;
        });

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(true) };
        component.onGridApiReady(mockGridApi);

        component.ngOnInit();

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        expect(deleteButton.tooltip()).toBe('Delete quote');
      });
    });

    describe('itemClicked', () => {
      it('should call onDeleteQuoteClicked when clicked', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        const mockGridApi = { isNewRowActive: jest.fn().mockReturnValue(false) };
        component.onGridApiReady(mockGridApi);

        component.mepGrid = {
          dxGrid: {
            instance: {
              cancelEditData: jest.fn(),
              deleteRow: jest.fn(),
              getRowIndexByKey: jest.fn().mockReturnValue(0)
            }
          }
        } as any;

        component.ngOnInit();

        const onDeleteQuoteClickedSpy = jest.spyOn(component as any, 'onDeleteQuoteClicked');

        const deleteButton = component.gridOptions.toolbarOptions.items.find(item => item.id === 'deleteQuote');

        deleteButton.itemClicked({});

        expect(onDeleteQuoteClickedSpy).toHaveBeenCalled();
      });
    });
  });

  describe('Allocate Cost Toolbar Button', () => {
    describe('visibility', () => {
      it('should be visible when costAllocationEnabled feature flag is true', () => {
        const featureFlagsApi = MockService(FeatureFlagsApi, {
          getFlagStatus: () => signal(true),
        });

        TestBed.overrideProvider(FeatureFlagsApi, { useValue: featureFlagsApi });

        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        component.ngOnInit();

        const allocateCostButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'allocateCost'
        );

        expect(allocateCostButton).toBeDefined();
        expect(allocateCostButton.visible).toBe(true);
      });

      it('should not be visible when costAllocationEnabled feature flag is false', () => {
        const featureFlagsApi = MockService(FeatureFlagsApi, {
          getFlagStatus: () => signal(false),
        });

        TestBed.overrideProvider(FeatureFlagsApi, { useValue: featureFlagsApi });

        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        component.ngOnInit();

        const allocateCostButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'allocateCost'
        );

        expect(allocateCostButton).toBeDefined();
        expect(allocateCostButton.visible).toBe(false);
      });
    });

    describe('configuration', () => {
      it('should have correct button properties', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;
        const translocoService = TestBed.inject(TranslocoService);

        component.ngOnInit();

        const allocateCostButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'allocateCost'
        );

        expect(allocateCostButton).toBeDefined();
        expect(allocateCostButton.id).toBe('allocateCost');
        expect(allocateCostButton.text).toBe(
          translocoService.translate('closeoutFeature.allocateCost')
        );
        expect(allocateCostButton.tooltipText).toBe(
          translocoService.translate('closeoutFeature.allocateCostTooltip')
        );
        expect(allocateCostButton.templateCssClass).toBe('theme-button-primary-outline');
      });
    });

    describe('itemClicked', () => {
      it('should navigate to cost-allocation route with correct state when no quotes are selected', () => {
        const router = TestBed.inject(Router);
        jest.spyOn(router, 'navigate');

        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        component.mepGrid = { dxGrid: { instance: { getSelectedRowKeys: jest.fn().mockReturnValue([]) } } } as any;
        component.ngOnInit();

        const allocateCostButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'allocateCost'
        );

        allocateCostButton.itemClicked({});

        expect(router.navigate).toHaveBeenCalledWith(['/estimate-closeout/cost-allocation'], {
          state: { filterByCostCategory: 'Quotes' },
        });
      });

      it('should pass selectedCostItemIds in navigation state when quotes are selected', () => {
        const router = TestBed.inject(Router);
        jest.spyOn(router, 'navigate');

        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        component.mepGrid = { dxGrid: { instance: { getSelectedRowKeys: jest.fn().mockReturnValue(['quote-1', 'quote-2']) } } } as any;
        component.ngOnInit();

        const allocateCostButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'allocateCost'
        );

        allocateCostButton.itemClicked({});

        expect(router.navigate).toHaveBeenCalledWith(['/estimate-closeout/cost-allocation'], {
          state: { filterByCostCategory: 'Quotes', selectedCostItemIds: ['quote-1', 'quote-2'] },
        });
      });

      it('should call onAllocateCostClicked method when itemClicked is invoked', () => {
        const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
        const component = fixture.componentInstance;

        component.mepGrid = { dxGrid: { instance: { getSelectedRowKeys: jest.fn().mockReturnValue([]) } } } as any;
        jest.spyOn(component as any, 'onAllocateCostClicked');

        component.ngOnInit();

        const allocateCostButton = component.gridOptions.toolbarOptions.items.find(
          (item) => item.id === 'allocateCost'
        );

        allocateCostButton.itemClicked({});

        expect((component as any).onAllocateCostClicked).toHaveBeenCalled();
      });
    });
  });
});
