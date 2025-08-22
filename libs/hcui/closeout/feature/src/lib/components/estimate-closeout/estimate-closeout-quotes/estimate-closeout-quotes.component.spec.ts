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
import { signal } from '@angular/core';
import CustomStore from 'devextreme/data/custom_store';
import { of } from 'rxjs';
import { fi } from 'date-fns/locale';

describe('EstimateCloseoutQuotesComponent', () => {

  beforeEach(() => {
    const translocoServiceStub = {
      translate() {
        return <any>'caption';
      },
    };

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

    const customStoreProviderService = MockService(CustomStoreProviderService, {
      createCustomStore: jest.fn().mockReturnValue({
        key: 'id',
        push: jest.fn(),
      }),
    });

    const estimateApi = MockService(EstimatesApi, {
      selectedEstimateId: signal('estimateId'),
    });

    const facadeStub = MockService(CloseoutQuotesFacade, {
      quoteCreated: jest.fn(),
      quoteCreatedSuccess$: of(null),
      quoteCostUpdatedSuccess$: of({
        quoteId: 'quoteId',
        cost: 100,
        netCost: 100,
        quoteTotal: 100,
      }),
      quoteTaxUpdatedSuccess$: of({
        quoteId: 'quoteId',
        tax: 10,
        netCost: 100,
        quoteTotal: 110,
      })
    });
   
    TestBed.configureTestingModule({
      declarations: [
        EstimateCloseoutQuotesComponent,
        MockComponent(MEPGridComponent),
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
      providers: [     
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimateCloseoutQuotesGridConfig, useValue: estimateCloseoutQuotesGridConfig },
        { provide: CustomStoreProviderService, useFactory: () => customStoreProviderService },
        { provide: EstimatesApi, useFactory: () => estimateApi },
        { provide: CloseoutQuotesFacade, useValue: facadeStub },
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
      const component = fixture.componentInstance;
      const pushSpy = jest.spyOn(component.gridOptions.dataSource as CustomStore, 'push');

      expect(pushSpy).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          cost: 100,
          netCost: 100,
          total: 100
        }
      }]);
    });

     it('should subscribe to closeoutQuotesFacade.quoteTaxUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const pushSpy = jest.spyOn(component.gridOptions.dataSource as CustomStore, 'push');

      expect(pushSpy).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          tax: 10,
          netCost: 100,
          total: 110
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
      expect(component.gridOptions.dataSource).toBeInstanceOf(CustomStore);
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
      expect(component.gridOptions.toolbarOptions.items[1].template).toEqual('createAction');       
    });

    it('should call facade to start signalR connection', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const facade = TestBed.inject(CloseoutQuotesFacade);
      jest.spyOn(facade, 'startQuotesSignalR');
      component.ngOnInit();
      expect(facade.startQuotesSignalR).toHaveBeenCalledWith('estimateId');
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
        cost: undefined,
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
});

