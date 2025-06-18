import { TestBed } from '@angular/core/testing';
import { EstimateCloseoutQuotesComponent } from './estimate-closeout-quotes.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EstimateCloseoutQuotesGridConfig } from './configuration/estimate-closeout-quotes-grid-config';
import { MockComponent, MockService } from 'ng-mocks';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import dxDataGrid from 'devextreme/ui/data_grid';
import { DxDataGridComponent } from 'devextreme-angular';
import { By } from '@angular/platform-browser';
import { CloseoutQuote } from '@hcworkspace/hcui/closeout/data-access';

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
      ],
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
        description: '',
        supplier: '',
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
});

