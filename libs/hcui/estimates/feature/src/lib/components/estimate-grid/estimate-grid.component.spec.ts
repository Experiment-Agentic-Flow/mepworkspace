import { fakeAsync, TestBed, tick } from '@angular/core/testing';

import { EstimateGridComponent } from './estimate-grid.component';
import { of } from 'rxjs';
import { Estimate, EstimatesFacade, EstimateViewModel } from '@hcworkspace/hcui/estimates/data-access';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { Currency } from '@hcworkspace/utils-common';
import { EstimateGridConfig } from './configuration/estimate-grid-config';
import { MEPGridComponent } from '@hcworkspace/shared/user-interface/mep-grid';
import { By } from '@angular/platform-browser';
import { MockComponent } from 'ng-mocks';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CreateEstimateComponent } from '../create-estimate/create-estimate.component';
import { RouterTestingModule } from '@angular/router/testing';

describe('EstimateGridComponent', () => {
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
          dataField: 'name',
        },
      ],
      stateStoring: { storageKey: '' },
    },
  };
  const estimates: Estimate[] = [
    {
      id: 'abc',
      name: 'ekp',
      isDeleted: false,
      projectId: '',
      estimateid: 'id1',
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: 'Draft',
      contentLanguage: 'en',
    },
    {
      id: 'abcd',
      name: 'ekp1',
      isDeleted: false,
      projectId: '',
      estimateid: 'id1',
      estimatorName: 'string',
      dueDate: null,
      createdDate: null,
      firstDrawingThumbUri: 'string',
      measurementSystem: null,
      laborUnits: null,
      priceUpdateAvailable: false,
      datePriceUpdateAvailable: new Date(),
      physicalDrawings: [],
      currency: Currency.USD,
      mcaaLaborChosen: true,
      region: 'US',
      industry: DiscriminatorIndustry.Mechanical,
      status: 'Draft',
      contentLanguage: 'en',
    },
  ];

  let estimatesFacadeStub: EstimatesFacade;
  estimatesFacadeStub = <any>{
    get allEstimates$() {
      return of(estimates);
    },
    get loaded$() {
      return of();
    },
  };
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, RouterTestingModule],
      declarations: [EstimateGridComponent, MockComponent(MEPGridComponent), MockComponent(CreateEstimateComponent)],
      providers: [
        { provide: EstimateGridConfig, useFactory: () => gridConfigFactoryStub },
        { provide: EstimatesFacade, useFactory: () => estimatesFacadeStub },
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(EstimateGridComponent);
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
      const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(service, 'allEstimates$').and.returnValue(of([]));
      spyOnProperty(service, 'loaded$').and.returnValue(of(true));

      const fixture = TestBed.createComponent(EstimateGridComponent);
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
      const service: EstimatesFacade = TestBed.inject(EstimatesFacade);
      spyOnProperty(service, 'allEstimates$').and.returnValue(of(estimates));
      spyOnProperty(service, 'loaded$').and.returnValue(of(true));
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      const mepGrid = fixture.debugElement.query(By.directive(MEPGridComponent)).componentInstance as MEPGridComponent;
      mepGrid.gridOptions.onContentReady(contentReadyEventArgs);

      tick(100);

      expect(fixture.debugElement.query(By.css('.dx-datagrid-nodata'))).toEqual(null);
    }));

    it('createEstimate should set isCreateEstimatePopUpVisible to true and initialize estimateViewModel', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;
      component.user = 'EstimatorName';
      const expectedUser = new EstimateViewModel(component.user);

      component.createEstimate();

      expect(component.isCreateEstimatePopUpVisible).toBeTruthy();
      expect(component.estimateViewModel).toEqual(expectedUser);
    });

    it('onClosePopup should set isCreateEstimatePopUpVisible to false', () => {
      const testFixture = TestBed.createComponent(EstimateGridComponent);
      const component = testFixture.componentInstance;

      component.onClosePopup();

      expect(component.isCreateEstimatePopUpVisible).toBeFalsy();
    });
  });

  describe('onActionItemClicked()', () => {
    it('should call createEstimate() if action is create', () => {
      const fixture = TestBed.createComponent(EstimateGridComponent);
      const component = fixture.componentInstance;
      const addSpy = spyOn(component, 'createEstimate');

      component.onActionItemClicked('create');

      expect(addSpy).toHaveBeenCalled();
    });
  });
});
