import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectModelItemTypesComponent } from './select-model-item-types.component';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { QuantityTakeoffService, StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('SelectModelItemTypesComponent', () => {
  let component: SelectModelItemTypesComponent;
  let fixture: ComponentFixture<SelectModelItemTypesComponent>;
  let quantityTakeoffService: QuantityTakeoffService;
  let stateService: StateService;

  beforeEach(async () => {
    quantityTakeoffService = MockService(QuantityTakeoffService, {});
    spyOnAllFunctions(quantityTakeoffService);
    (quantityTakeoffService.getItemTypes as jest.Mock).mockReturnValue([
      { id: '1', name: 'column' },
      { id: '2', name: 'slab' },
    ]);

    stateService = MockService(StateService, {
      selectedEstimateId$: of('selected_estimate_Id'),
      accessToken$: of('access_token'),
    });
    spyOnAllFunctions(stateService);

    await TestBed.configureTestingModule({
      declarations: [
        SelectModelItemTypesComponent,
        MockComponent(DxPopupComponent),
        MockComponent(DxScrollViewComponent),
      ],
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        DxPopupModule,
      ],
      providers: [
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: StateService, useValue: stateService },
        { provide: QuantityTakeoffService, useValue: quantityTakeoffService },

        provideMockStore(),
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectModelItemTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
    expect(component.itemTypes).toEqual([
      { id: '1', name: 'column' },
      { id: '2', name: 'slab' },
    ]);
  });

  it('should emit close event', () => {
    createComponent();
    component.cancelSelectModelModal();
    expect(component.close.emit).toHaveBeenCalled();
  });

  it('should emit continue event', () => {
    createComponent();
    component.selectedItemTypes = [{ id: '1', name: 'column' }];
    component.onContinueToSelectProperties();
    expect(component.continue.emit).toHaveBeenCalledWith(['1']);
  });

  it('should add item type to selected item types', () => {
    createComponent();
    component.selectedItemTypes = [];
    component.itemTypeSelectionChanged({ id: '1', name: 'column' }, { target: { checked: true } });
    expect(component.selectedItemTypes).toEqual([{ id: '1', name: 'column' }]);
  });

  it('should remove item type from selected item types', () => {
    createComponent();
    component.selectedItemTypes = [{ id: '1', name: 'column' }];
    component.itemTypeSelectionChanged({ id: '1', name: 'column' }, { target: { checked: false } });
    expect(component.selectedItemTypes).toEqual([]);
  });

  it('should not add item type to selected item types if already exists', () => {
    createComponent();
    component.selectedItemTypes = [
      { id: '1', name: 'column' },
      { id: '2', name: 'slab' },
    ];
    component.itemTypeSelectionChanged({ id: '1', name: 'column' }, { target: { checked: true } });
    expect(component.selectedItemTypes).toEqual([
      { id: '1', name: 'column' },
      { id: '2', name: 'slab' },
    ]);
  });

  it('should not remove item type from selected item types if not exists', () => {
    createComponent();
    component.itemTypeSelectionChanged({ id: '1', name: 'column' }, { target: { checked: false } });
    expect(component.selectedItemTypes).toEqual([{ id: '2', name: 'slab' }]);
  });
});
