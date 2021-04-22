import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Category, DirectCostsFacade } from '@hcworkspace/hcui/direct-costs/data-access';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { DirectCost } from 'libs/hcui/direct-costs/data-access/src/lib/models/direct-cost';
import { Status } from 'libs/hcui/direct-costs/data-access/src/lib/models/status';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { DirectCostsGridConfig } from './configuration/direct-costs-grid-config';
import { DirectCostsGridComponent } from './direct-costs-grid.component';

describe('DirectCostsGridComponent', () => {
  const gridConfigFactoryStub = {
    options: <any>{
      editing: {
        mode: undefined,
      },
      scrolling: {
        showScrollbar: undefined,
      },
      paging: {
        pageSize: undefined,
      },
      onContentReady: undefined,
      columns: [
        {
          dataField: 'category',
        },
      ],
      stateStoring: { storageKey: '' },
    },
  };


  const directCosts: DirectCost[] = [
    {
      id: '111',
      status: Status.Approved,
      category: Category.GeneralExpenses,
      description: 'Description of the Direct Cost  1',
      creationDate: new Date('2021-01-25T06:28:18.000Z'),
      approvedDate: new Date('2021-01-25T08:28:18.000Z'),
      quantity: 1,
      cost: 2,
      total: 2,
      contractId: 'contractId1',
    },
    {
      id: '222',
      status: Status.Approved,
      category: Category.GeneralExpenses,
      description: 'Description of the Direct Cost 2',
      creationDate: new Date('2021-01-25T06:28:18.000Z'),
      approvedDate: new Date('2021-01-25T08:28:18.000Z'),
      quantity: 1,
      cost: 2,
      total: 2,
      contractId: 'contractId2',
    },
  ];
  let directCostsFacadeStub: DirectCostsFacade;
  directCostsFacadeStub = <any>{
    get directCostsLoaded$() {
      return of(directCosts);
    },
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DirectCostsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: DirectCostsGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: DirectCostsFacade, useFactory: () => directCostsFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DirectCostsGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  describe('OnContentReady', () => {
    it('should prepare no data text on content ready', fakeAsync(() => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata';
      noDataDiv.innerHTML = 'noDataText';
      grid.append(noDataDiv);

      const noDataContainerDiv = document.createElement('div');
      noDataContainerDiv.id = 'noDataContainer';
      noDataContainerDiv.innerHTML = 'noDataText';
      grid.append(noDataContainerDiv);

      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(DirectCostsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);
      fixture.detectChanges();

      tick(200);

      expect(noDataContainerDiv.innerText).toEqual('noDataText');
    }));

    it('should not prepare no data text on content ready', fakeAsync(() => {
      const grid = document.createElement('div');
      const noDataDiv = document.createElement('div');
      noDataDiv.className = 'dx-datagrid-nodata-demo';
      noDataDiv.innerHTML = 'noDataText';
      grid.append(noDataDiv);
      const contentReadyEventArgs = <any>{
        component: {
          element() {
            return grid;
          },
        },
      };

      const fixture = TestBed.createComponent(DirectCostsGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(fixture.debugElement.query(By.css(".dx-datagrid-nodata"))).toEqual(null);
    }));
  });
});
