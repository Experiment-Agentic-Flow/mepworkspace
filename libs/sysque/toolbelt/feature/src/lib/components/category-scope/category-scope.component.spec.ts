import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryScopeComponent } from './category-scope.component';
import { DxContextMenuComponent, DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList } from '@angular/core';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';

describe('CategoryScopeComponent', () => {
  let component: CategoryScopeComponent;
  let fixture: ComponentFixture<CategoryScopeComponent>;

  const fittingItem1: Item = {
    description: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isEnabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: true
  };

  const fittingItem2: Item = {
    description: 'Test Description',
    angle: '45',
    connectors: '2',
    displayPosition: 'Test Position',
    manufacturer: 'Test Manufacturer',
    sizeRange: 'Test Size Range',
    serviceColor: 'Test Service Color',
    shape: 'Test Shape',
    serviceType: 'Test Service Type',
    leadLength: '5',
    bendRadius: '2',
    id: '123',
    isDefault: false,
    image: '',
    isEnabled: false,
    tooltipItems: [],
    lengthTooltip: '10',
    name: 'Test Name',
    fittingType: 'Elbow',
    category: 'Test Category',
    unit: '',
    spacing: '',
    distFromFittings: '',
    distFromCouplings: '',
    distFromBeam: '',
    diameter: '',
    depth: '',
    width: '',
    errorRodLength: '',
    errorHangerColor: '',
    rodDiameter: '',
    noOverride: false,
    tooltipVisible: false
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoryScopeComponent,],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],

    }).compileComponents();

    fixture = TestBed.createComponent(CategoryScopeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit category changes', () => {
    const spy = jest.spyOn(component.categoryChanged, 'emit');

    const event = { value: 'test' };

    component.onCategoryChanged(event);

    expect(spy).toHaveBeenCalledWith(event);
  });

  it('should close all context menus on document click', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };
  
    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);
  
    component.contextMenus = contextMenus;    
    component.fittingsList = [fittingItem1];
  
    component.onDocumentClick(new MouseEvent('click'));
  
    expect(contextMenu1.visible).toBe(false);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should close all other context menus on context menu showing', () => {
    const contextMenu1 = { visible: true };
    const contextMenu2 = { visible: true };
  
    const contextMenus = new QueryList<DxContextMenuComponent>();
    contextMenus.reset([contextMenu1, contextMenu2] as DxContextMenuComponent[]);
  
    component.contextMenus = contextMenus;
  
    component.onContextMenuShowing({ component: contextMenu1 });
  
    expect(contextMenu1.visible).toBe(true);
    expect(contextMenu2.visible).toBe(false);
  });

  it('should show tooltip for the specified fitting item', () => {
    const index = 0;   
    component.fittingsList = [fittingItem1, fittingItem2];
  
    component.tooltipMouseEnter(index);
  
    expect(component.fittingsList[index].tooltipVisible).toBe(true);
  });
  
  it('should hide tooltip for other fitting items', () => {
    const index = 0;  
    component.fittingsList = [fittingItem1, fittingItem2];
  
    component.tooltipMouseEnter(index);
  
    expect(component.fittingsList[0].tooltipVisible).toBe(true);
    expect(component.fittingsList[1].tooltipVisible).toBe(false);
  });

  it('should hide tooltip for the specified fitting item on mouse leave', () => {
    const event = {
      relatedTarget: {
        classList: {
          contains: jest.fn().mockReturnValue(true),
        },
      },
    };
    const index = 0;
    component.fittingsList = [fittingItem1, fittingItem2];
  
    component.tooltipMouseLeave(event, index);
  
    expect(component.fittingsList[index].tooltipVisible).toBe(true);
  });
  
  it('should hide tooltip for all fitting items except the specified one on mouse leave', () => {
    const event = {
      relatedTarget: {
        classList: {
          contains: jest.fn().mockReturnValue(false),
        },
      },
    };
    const index = 0;
    component.fittingsList = [fittingItem1, fittingItem2];
  
    component.tooltipMouseLeave(event, index);
  
    expect(component.fittingsList[0].tooltipVisible).toBe(false);
    expect(component.fittingsList[1].tooltipVisible).toBe(false);
  });
});