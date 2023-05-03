import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CustomItemDataSourceBuilderService } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import DataSource from 'devextreme/data/data_source';
import { MockComponent, MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { CustomItemGridComponent } from '../custom-item-grid/custom-item-grid.component';
import { CustomItemsTakeoffComponent } from './custom-items-takeoff.component';

describe('CustomItemsTakeoffComponent', () => {
  let component: CustomItemsTakeoffComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffComponent>;

  beforeEach(async () => {
    const stateServiceStub = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      currencySymbol$: EMPTY,
    });

    await TestBed.configureTestingModule({
      declarations: [CustomItemsTakeoffComponent, MockComponent(CustomItemGridComponent)],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        {
          provide: CustomItemDataSourceBuilderService,
          useFactory: () => MockService(CustomItemDataSourceBuilderService),
        },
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
});
