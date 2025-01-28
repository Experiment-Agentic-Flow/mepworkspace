import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SelectModelItemTypesComponent } from './select-model-item-types.component';
import { DxPopupComponent, DxPopupModule, DxScrollViewComponent } from 'devextreme-angular';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { MockComponent, MockService } from 'ng-mocks';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { BehaviorSubject, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { AddModelDialogService } from '../../../add-model-dialog-services/add-model-dialog.service';
import { ItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { set } from 'date-fns';

describe('SelectModelItemTypesComponent', () => {
  let component: SelectModelItemTypesComponent;
  let fixture: ComponentFixture<SelectModelItemTypesComponent>;
  let stateService: StateService;
  let addModelDialogService: jest.Mocked<AddModelDialogService>;
  const allItemTypes$ = new BehaviorSubject<ItemType[]>([]);
  const selectedItemTypes$ = new BehaviorSubject<ItemType[]>([]);

  const addModelDialogServiceMock = {
    setSelectedItemTypes: jest.fn(),
    allItemTypes$: allItemTypes$.asObservable(),
    selectedItemTypes$: selectedItemTypes$.asObservable(),
  }

  beforeEach(async () => {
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
        { provide: AddModelDialogService, useValue: addModelDialogServiceMock },

        provideMockStore(),
      ],
    }).compileComponents();
    addModelDialogService = TestBed.inject(AddModelDialogService) as jest.Mocked<AddModelDialogService>;
  });

  function createComponent() {
    fixture = TestBed.createComponent(SelectModelItemTypesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    jest.spyOn(component.close, 'emit').mockImplementation(() => {});
    jest.spyOn(component.continue, 'emit').mockImplementation(() => {});
  }

  describe('ngOnInit', () => {
    it('should initialize and set item types on ngOnInit', () => {
      // Arrange
      const itemTypes: ItemType[] = [{ id: '1', name: 'Type1' }];
      const allItemTypes$ = new BehaviorSubject<ItemType[]>(itemTypes);
      addModelDialogService.allItemTypes$ = allItemTypes$.asObservable();
      createComponent();
  
      // Act
      component.ngOnInit();
  
      // Assert
      expect(component.itemTypes).toEqual(itemTypes);
      expect(addModelDialogService.setSelectedItemTypes).toHaveBeenCalledWith(itemTypes);
    });
  
    it('should update selected item types after initial setup', () => {
      // Arrange
      const selectedItemTypes: ItemType[] = [{ id: '1', name: 'Type1' }];
      const selectedItemTypes$ = new BehaviorSubject<ItemType[]>(selectedItemTypes);
      addModelDialogService.selectedItemTypes$ = selectedItemTypes$.asObservable();
      
      // Act
      component.ngOnInit();
  
      // Assert
      expect(component.selectedItemTypes).toEqual(selectedItemTypes);
    });
  
    it('should not update selected item types before initial setup', () => {
      // Arrange
      const selectedItemTypes: ItemType[] = [{ id: '1', name: 'Type1' }];
      const selectedItemTypes$ = new BehaviorSubject<ItemType[]>([]);
      addModelDialogService.selectedItemTypes$ = selectedItemTypes$.asObservable();
  
      // Act
      component.ngOnInit();
  
      // Assert
      expect(component.selectedItemTypes).toEqual([]);
    });
  });

  it('should create', () => {
    createComponent();

    expect(component).toBeTruthy();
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

    expect(addModelDialogService.setSelectedItemTypes).toHaveBeenCalledWith([{ id: '1', name: 'column' }]);
    expect(component.continue.emit).toHaveBeenCalled;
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
    component.selectedItemTypes = [
      { id: '1', name: 'column' },
      { id: '2', name: 'slab' },
    ];
    
    component.itemTypeSelectionChanged({ id: '1', name: 'column' }, { target: { checked: false } });

    expect(component.selectedItemTypes).toEqual([{ id: '2', name: 'slab' }]);
  });

  describe('ngOnDestroy', () => {
    it('should complete unsubscribe$ on ngOnDestroy', () => {
      jest.spyOn(component['unsubscribe$'], 'next');
      jest.spyOn(component['unsubscribe$'], 'complete');
  
      component.ngOnDestroy();
  
      expect(component['unsubscribe$'].next).toHaveBeenCalled();
      expect(component['unsubscribe$'].complete).toHaveBeenCalled();
    });
  });
});
