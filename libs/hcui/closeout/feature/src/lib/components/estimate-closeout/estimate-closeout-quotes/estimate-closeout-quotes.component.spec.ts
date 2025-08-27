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
import { ContactsApi } from '@hcworkspace/shared-platform-mep-contacts-api';
import { Contact } from '@hcworkspace/shared/platform/mep-contacts/model';
import { Component, EventEmitter, Input, Output } from '@angular/core';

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
        costAdjPercent: 10,
        costAdjAmount: 10,
        netCost: 110,
        quoteTotal: 110,
      }),
      quoteCostAdjustmentUpdatedSuccess$: of({
        quoteId: 'quoteId',
        costAdjPercent: 7,
        costAdjAmount: 15,
        netCost: 115,
        quoteTotal: 130
      }),
      quoteTaxUpdatedSuccess$: of({
        quoteId: 'quoteId',
        tax: 10,
        netCost: 100,
        quoteTotal: 110,
      }),
      quoteMarkupUpdatedSuccess$: of({
        quoteId: 'quoteId',
        markup: 20,
        netCost: 100,
        quoteTotal: 120,
      })
    });

    const contactsApi = MockService(ContactsApi, {
      isBusy$: of(false),
      isPanelOpen$: of(false),
      isPanelOpen: signal(false),
      closePanel: jest.fn(),
      saveContact: jest.fn(),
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
      providers: [     
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: EstimateCloseoutQuotesGridConfig, useValue: estimateCloseoutQuotesGridConfig },
        { provide: CustomStoreProviderService, useFactory: () => customStoreProviderService },
        { provide: EstimatesApi, useFactory: () => estimateApi },
        { provide: CloseoutQuotesFacade, useValue: facadeStub },
        { provide: ContactsApi, useValue: contactsApi },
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
          costAdjPercent: 10,
          costAdjAmount: 10,
          netCost: 110,
          total: 110
        }
      }]);
    });

    it('should subscribe to closeoutQuotesFacade.quoteCostAdjustmentUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const pushSpy = jest.spyOn(component.gridOptions.dataSource as CustomStore, 'push');

      expect(pushSpy).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          costAdjPercent: 7,
          costAdjAmount: 15,
          netCost: 115,
          total: 130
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
    
    it('should subscribe to closeoutQuotesFacade.quoteMarkupUpdatedSuccess$ and push updates to the grid', () => {
      const fixture = TestBed.createComponent(EstimateCloseoutQuotesComponent);
      const component = fixture.componentInstance;
      const pushSpy = jest.spyOn(component.gridOptions.dataSource as CustomStore, 'push');

      expect(pushSpy).toHaveBeenCalledWith(<any>[{
        type: 'update',
        key: 'quoteId',
        data: {
          markup: 20,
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
});

