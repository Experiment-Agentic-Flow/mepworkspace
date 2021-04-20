import { ComponentFixture, fakeAsync, TestBed, tick } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DirectCostsService } from '@hcworkspace/hcui/direct-costs/data-access';
import { MEPGridComponent } from '@hcworkspace/hcui/shared/ui';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { of } from 'rxjs';
import { StateService } from '../application-services/state.service';
import { DirectCostsGridConfig } from './configuration/direct-costs-grid-config';

import { DirectCostsGridComponent } from './direct-costs-grid.component';

describe('DirectCostsGridComponent', () => {
  const stateServiceStub = {
    get accessToken$() {
      return of('testToken');
    },
  };

  const gridConfigFactoryStub = {
    options: <any>{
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
  const directCostsServiceStub: DirectCostsService = <any>{
    loadItems() {},
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [DirectCostsGridComponent, MockComponent(MEPGridComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: DirectCostsGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: DirectCostsService, useFactory: () => directCostsServiceStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(DirectCostsGridComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });

  it('should call loadItems on ngOnInit()', () => {
    const stateService: StateService = TestBed.inject(StateService);

    const accessToken = '0000545452';
    spyOnProperty(stateService, 'accessToken$').and.returnValue(of(accessToken));

    const estimateLineItemService: DirectCostsService = TestBed.inject(DirectCostsService);
    const loadItemsSpy = spyOn(estimateLineItemService, 'loadItems');

    const fixture = TestBed.createComponent(DirectCostsGridComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(loadItemsSpy).toHaveBeenCalledTimes(1);

    expect(loadItemsSpy).toHaveBeenCalledWith(component.directCost, accessToken);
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

      tick(100);

      expect(noDataDiv.innerText).not.toEqual(undefined);
    }));
  });
});
