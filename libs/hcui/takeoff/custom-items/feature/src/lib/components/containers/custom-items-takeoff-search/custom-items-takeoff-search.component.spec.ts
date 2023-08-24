import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { CustomItemGridComponent } from '../../custom-item-grid/custom-item-grid.component';
import { CustomItemsTakeoffPanelComponent } from '../../custom-items-takeoff-panel/custom-items-takeoff-panel.component';
import { CustomItemsTakeoffSearchComponent } from './custom-items-takeoff-search.component';
import { CreateCustomItemPanelComponent } from '../../create-custom-item-panel/create-custom-item-panel.component';
import { By } from '@angular/platform-browser';

describe('CustomItemsTakeoffSearchComponent', () => {
  let component: CustomItemsTakeoffSearchComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffSearchComponent>;
  let customItemsTakeoffSearchFacade: CustomItemsTakeoffSearchFacade;

  let mockLineItem: EstimateLineItem;
  
  beforeEach(waitForAsync(() => {
    const initialState = {
      isDisplayTakeoffCustomItemPanel: false,
      isDisplayCreateCustomItemPanel: false,
    };
    
    mockLineItem = {
      id: '345667',
      catalog: Catalog.Luckins,
      catalogNumber: '12345',
      discountMultiplier: 1,
      estimateId: '1',
      itemId: '1',
      itemDescription: 'Test description',
      itemType: 'itemType',
      manufacturer: 'test manufacturer',
      material: ' ',
      netPrice: 0,
      origin: Origin.Manual,
      priceTotal: 0,
      sizeString: 'No Size',
      isAssembly: false,
      labor: 1,
      laborQuantity: 1,
      laborTotal: 100,
      priceQuantity: 1,
      quantity: 10,
      sizes: [],
      unitPrice: 1,
      wbsMetadata: undefined,
      annotationGroupId: 'id'
    };

    const stateServiceStub = MockService(StateService, {
      selectedEstimateId$: EMPTY,
      currencySymbol$: EMPTY,

    });

    customItemsTakeoffSearchFacade = MockService(CustomItemsTakeoffSearchFacade);
    spyOnAllFunctions(customItemsTakeoffSearchFacade);
    customItemsTakeoffSearchFacade.isDisplayCreateCustomItemPanel$ = of(false);
    customItemsTakeoffSearchFacade.isDisplayTakeoffCustomItemPanel$ = of(false);

    TestBed.configureTestingModule({
      declarations: [
        CustomItemsTakeoffSearchComponent,
        MockComponent(CustomItemGridComponent),
        MockComponent(CustomItemsTakeoffPanelComponent),
        MockComponent(CreateCustomItemPanelComponent),
      ],
      // imports: [provideMockStore({ initialState })],
      providers: [{ provide: StateService, useFactory: () => stateServiceStub }],
    }).compileComponents();

    TestBed.overrideProvider(CustomItemsTakeoffSearchFacade, { useFactory: () => customItemsTakeoffSearchFacade });

    fixture = TestBed.createComponent(CustomItemsTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  describe('onTakeoffContentSelected', () => {
    it('should call takeoffContentSelected from customItemsTakeoffFacade with selected estimate line item', () => {
      const estimateLineItem = { catalog: Catalog.Custom, itemId: 'itemId' } as EstimateLineItem;
      component.onTakeoffContentSelected(estimateLineItem);
      expect(customItemsTakeoffSearchFacade.takeoffContentSelected).toHaveBeenCalledWith(estimateLineItem);
    });
  });

  describe('onCreateCustomItem', () => {
    it('should call createCustomItem from customItemsTakeoffFacade', () => {
      component.onCreateCustomItem();
      
      expect(customItemsTakeoffSearchFacade.createCustomItem).toHaveBeenCalled();
    });
  });

  describe('onReplaceSelectedItem', () => {
    it('should call initiateReplaceItem from customItemsTakeoffFacade', () => {
      const item = mockLineItem;

      component.onReplaceSelectedItem(item);
      
      expect(customItemsTakeoffSearchFacade.initiateReplaceItem).toHaveBeenCalledOnceWith(item);
    });

    it('should reaplce the id array with a single string id and call initiateReplaceItem from customItemsTakeoffFacade', () => {
      const item = <any>{ ...mockLineItem, id: ['id'] };

      component.onReplaceSelectedItem(item);

      expect(customItemsTakeoffSearchFacade.initiateReplaceItem).toHaveBeenCalledOnceWith({ ...item, id: 'id' });
    });
  });

  it('should display CreateCustomItemPanel when isDisplayCreateCustomItemPanel is true', () => {
    customItemsTakeoffSearchFacade.isDisplayCreateCustomItemPanel$ = of(true);
    const fixture = TestBed.createComponent(CustomItemsTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    let createCustomItemPanel = fixture.debugElement
      .query(By.directive(CreateCustomItemPanelComponent))
      .injector.get(CreateCustomItemPanelComponent);

    expect(createCustomItemPanel).not.toBeNull();
  });

  it('should display CustomItemsTakeoffPanel when isDisplayTakeoffCustomItemPanel is true', () => {
    customItemsTakeoffSearchFacade.isDisplayTakeoffCustomItemPanel$ = of(true);
    const fixture = TestBed.createComponent(CustomItemsTakeoffSearchComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    let customItemsTakeoffPanelComponent = fixture.debugElement
      .query(By.directive(CustomItemsTakeoffPanelComponent))
      .injector.get(CustomItemsTakeoffPanelComponent);

    expect(customItemsTakeoffPanelComponent).not.toBeNull();
  });
});
