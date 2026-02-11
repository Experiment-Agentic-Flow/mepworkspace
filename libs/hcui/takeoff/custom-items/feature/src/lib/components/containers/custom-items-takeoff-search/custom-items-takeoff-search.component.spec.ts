import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { CustomItemsTakeoffSearchFacade } from '@hcworkspace/hcui/takeoff/custom-items/data-access';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { EstimateLineItem, Origin } from '@hcworkspace/takeoff/estimate/model';
import { MockComponent, MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { CreateCustomItemPanelComponent } from '../../create-custom-item-panel/create-custom-item-panel.component';
import { CustomItemGridComponent } from '../../custom-item-grid/custom-item-grid.component';
import { CustomItemsTakeoffPanelComponent } from '../../custom-items-takeoff-panel/custom-items-takeoff-panel.component';
import { CustomItemsTakeoffSearchComponent } from './custom-items-takeoff-search.component';

describe('CustomItemsTakeoffSearchComponent', () => {
  let component: CustomItemsTakeoffSearchComponent;
  let fixture: ComponentFixture<CustomItemsTakeoffSearchComponent>;
  let customItemsTakeoffSearchFacade: CustomItemsTakeoffSearchFacade;

  let mockLineItem: EstimateLineItem;

  beforeEach(async () => {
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
      annotationGroupId: 'id',
      laborValues: {},
    };

    customItemsTakeoffSearchFacade = MockService(CustomItemsTakeoffSearchFacade);
    spyOnAllFunctions(customItemsTakeoffSearchFacade);
    customItemsTakeoffSearchFacade.isDisplayCreateCustomItemPanel$ = of(false);
    customItemsTakeoffSearchFacade.isDisplayTakeoffCustomItemPanel$ = of(false);

    await TestBed.configureTestingModule({
      declarations: [
        CustomItemsTakeoffSearchComponent,
        MockComponent(CustomItemGridComponent),
        MockComponent(CustomItemsTakeoffPanelComponent),
        MockComponent(CreateCustomItemPanelComponent),
      ],
      providers: [
        provideZoneChangeDetection()
      ],
    }).compileComponents();

    TestBed.overrideProvider(CustomItemsTakeoffSearchFacade, { useFactory: () => customItemsTakeoffSearchFacade });

    fixture = TestBed.createComponent(CustomItemsTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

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

      expect(customItemsTakeoffSearchFacade.initiateReplaceItem).toHaveBeenCalledWith(item);
      expect(customItemsTakeoffSearchFacade.initiateReplaceItem).toHaveBeenCalledTimes(1);
    });

    it('should reaplce the id array with a single string id and call initiateReplaceItem from customItemsTakeoffFacade', () => {
      const item = <any>{ ...mockLineItem, id: ['id'] };

      component.onReplaceSelectedItem(item);

      expect(customItemsTakeoffSearchFacade.initiateReplaceItem).toHaveBeenCalledWith({ ...item, id: 'id' });
      expect(customItemsTakeoffSearchFacade.initiateReplaceItem).toHaveBeenCalledTimes(1);
    });
  });

  it('should display CreateCustomItemPanel when isDisplayCreateCustomItemPanel is true', () => {
    customItemsTakeoffSearchFacade.isDisplayCreateCustomItemPanel$ = of(true);
    const fixture = TestBed.createComponent(CustomItemsTakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    const createCustomItemPanel = fixture.debugElement
      .query(By.directive(CreateCustomItemPanelComponent))
      .injector.get(CreateCustomItemPanelComponent);

    expect(createCustomItemPanel).not.toBeNull();
  });

  it('should display CustomItemsTakeoffPanel when isDisplayTakeoffCustomItemPanel is true', () => {
    customItemsTakeoffSearchFacade.isDisplayTakeoffCustomItemPanel$ = of(true);
    const fixture = TestBed.createComponent(CustomItemsTakeoffSearchComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();

    const customItemsTakeoffPanelComponent = fixture.debugElement
      .query(By.directive(CustomItemsTakeoffPanelComponent))
      .injector.get(CustomItemsTakeoffPanelComponent);

    expect(customItemsTakeoffPanelComponent).not.toBeNull();
  });
});
