import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import {
  CustomItemDataSourceBuilderService,
  CustomItemsTakeoffFacade,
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

  beforeEach(waitForAsync(() => {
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
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('Setup DataSource', () => {
    let fixture: ComponentFixture<CustomItemsTakeoffComponent>;
    let getDataSourceConfigurationSpy: jasmine.Spy<(dataSource: DataSource) => DataSource>;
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

    it('should load DataSource on custom items grid', () => {
      expect(component.itemsDataSource).toEqual(dataSource);
    });
  });

  describe('onTakeoffContentSelected', () => {
    it('should call takeoffContentSelected from customItemsTakeoffFacade with selected estimate line item', () => {
      const facade = TestBed.inject(CustomItemsTakeoffFacade);
      const customItemSelectedSpy = spyOn(facade, 'takeoffContentSelected');

      const estimateLineItem = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      component.onTakeoffContentSelected(estimateLineItem);

      expect(customItemSelectedSpy).toHaveBeenCalledWith(estimateLineItem);
    });
  });
});
