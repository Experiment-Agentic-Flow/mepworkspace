import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  CustomItemDataSourceBuilderService,
  CustomItemsTakeoffFacade,
  RequestOptions,
} from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemGridComponent } from '../custom-item-grid/custom-item-grid.component';
import { CustomItemsTakeoffPanelComponent } from '../custom-items-takeoff-panel/custom-items-takeoff-panel.component';
import { CustomItemsTakeoffComponent } from './custom-items-takeoff.component';

describe('CustomItemsTakeoffComponent', () => {
  let component: CustomItemsTakeoffComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      currencySymbol$: EMPTY,
    });

    TestBed.configureTestingModule({
      declarations: [
        CustomItemsTakeoffComponent,
        MockComponent(CustomItemGridComponent),
        MockComponent(CustomItemsTakeoffPanelComponent),
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: CustomItemDataSourceBuilderService,
          useFactory: () => MockService(CustomItemDataSourceBuilderService),
        },
        { provide: CustomItemsTakeoffFacade, useFactory: () => MockService(CustomItemsTakeoffFacade) },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CustomItemsTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Setup DataSource', () => {
    let fixture: ComponentFixture<CustomItemsTakeoffComponent>;
    let getDataSourceConfigurationSpy: jasmine.Spy<
      (dataSource: DataSource, requestOptions: RequestOptions) => DataSource
    >;
    const dataSource = <any>{ reload: () => {} };
    let selectedEstimateIdSubject: BehaviorSubject<string>;

    beforeEach(() => {
      selectedEstimateIdSubject = new BehaviorSubject('estimate-id-1');
      const stateService = TestBed.inject(StateService);
      stateService.selectedEstimateId$ = selectedEstimateIdSubject.asObservable();
      const customItemDataSourceBuilderService = TestBed.inject(CustomItemDataSourceBuilderService);
      getDataSourceConfigurationSpy = spyOn(customItemDataSourceBuilderService, 'getDataSourceConfiguration');
      getDataSourceConfigurationSpy.and.returnValue(dataSource);
      fixture = TestBed.createComponent(CustomItemsTakeoffComponent);
      fixture.detectChanges();
      component = fixture.componentInstance;
    });

    it('should setup DataSource by setting selected estimate id as filter options', () => {
      expect(getDataSourceConfigurationSpy.calls.all()[0].args[1].filterOptions.estimateId).toEqual('estimate-id-1');
    });

    it("should setup DataSource by setting catalog as 'custom' in filter options", () => {
      expect(getDataSourceConfigurationSpy.calls.all()[0].args[1].filterOptions.catalog).toEqual('Custom');
    });

    it('should load DataSource on custom items grid by given request options', () => {
      expect(component.itemsDataSource).toEqual(dataSource);
    });
  });

  describe('onCustomItemSelected', () => {
    it('should call customItemSelected from customItemsTakeoffFacade with selected item catalog and item Id', () => {
      const facade = TestBed.inject(CustomItemsTakeoffFacade);
      const customItemSelectedSpy = spyOn(facade, 'customItemSelected');

      component.onCustomItemSelected((<any>{ catalog: 'catalog', itemId: 'itemId' }) as EstimateLineItem);

      expect(customItemSelectedSpy).toHaveBeenCalledWith('catalog', 'itemId');
    });
  });
});
