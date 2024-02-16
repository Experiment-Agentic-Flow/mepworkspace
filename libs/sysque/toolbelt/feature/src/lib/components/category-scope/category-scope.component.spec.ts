import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CategoryScopeComponent } from './category-scope.component';
import { DxContextMenuComponent, DxSelectBoxModule } from 'devextreme-angular';
import { CUSTOM_ELEMENTS_SCHEMA, QueryList } from '@angular/core';
import { Item } from 'libs/sysque/toolbelt/data-access/src/lib/domain/item';
import { By } from '@angular/platform-browser';
import { CATEGORY_SCOPE_FACADE_TOKEN } from '../../../../../../toolbelt/data-access/src/lib/domain/facades-models/category-scope-facade-interface';
import { BehaviorSubject } from 'rxjs';
import { AlertType } from '../../../../../../shared/ui/src/lib/enums/alert-types';

describe('CategoryScopeComponent', () => {
  let component: CategoryScopeComponent;
  let fixture: ComponentFixture<CategoryScopeComponent>;

  const mockCategoryScopeFacade = {
    tooltipMouseEnter: jest.fn(),
    getLocalStorageUpdate: jest.fn().mockReturnValue(new BehaviorSubject<string>('test')),
    updateMenuItems: jest.fn(),
    menuItemsUpdate: jest.fn().mockReturnValue([{ text: 'Copy' }, { text: 'Duplicate' }]),
    onContextMenuItemClick: jest.fn(),
    downloadFitting: jest.fn(),
  };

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
    tooltipVisible: true,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offSetType: '',
    bendType: '',
    specId: ''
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
    tooltipVisible: false,
    itemType: '',
    isEditViewSettings: false,
    isHanger: '',
    isSysQueConnectOn: false,
    offSetType: '',
    bendType: '',
    specId: ''
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CategoryScopeComponent,],
      imports: [DxSelectBoxModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        { provide: CATEGORY_SCOPE_FACADE_TOKEN, useValue: mockCategoryScopeFacade },
      ],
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
    const spy = jest.spyOn(mockCategoryScopeFacade, 'getLocalStorageUpdate');
    component.fittingsList = [fittingItem1, fittingItem2];

    component.tooltipMouseEnter(index);
  
    expect(spy).toHaveBeenCalled();
    expect(component.fittingsList[index].tooltipVisible).toBe(true);
  });
  
  it('should hide tooltip for other fitting items', () => {
    const index = 0;
    const spy = jest.spyOn(mockCategoryScopeFacade, 'getLocalStorageUpdate');
   
    component.fittingsList = [fittingItem1, fittingItem2];
    
    component.tooltipMouseEnter(index);
  
    expect(spy).toHaveBeenCalled();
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

  it('should add "Copy" and "Duplicate" to defaultItems', () => {
    component.isMenuUpdated = false;
    const item: Item = {
      itemType: "ElectricalTypeItems",
      isSysQueConnectOn: false,
      description: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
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
      isEditViewSettings: false,
      isHanger: '',
      offSetType: '',
      bendType: '',
      specId: ''
    };
    component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' }),
        expect.objectContaining({ text: 'Duplicate' })
      ])
    );
  });

  it('should add "Copy" to defaultItems', () => {
    component.isMenuUpdated = false;
    const item: Item = {
      itemType: "AddDefaultItem",
      isSysQueConnectOn: false,
      shape: "Conduit",
      description: '',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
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
      isEditViewSettings: false,
      isHanger: '',
      offSetType: '',
      bendType: '',
      specId: ''
    };
    component.updateMenuItems(item);

    expect(component.defaultItems).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ text: 'Copy' })
      ])
    );
  });

  it('should call onContextMenuItemClick method for Download latest fitting case', () => {
    const item : Item = {
      description: 'test description',
      id: '',
      isDefault: false,
      displayPosition: '',
      image: '',
      isEnabled: false,
      tooltipItems: [],
      name: '',
      fittingType: '',
      connectors: '',
      shape: '',
      lengthTooltip: '',
      manufacturer: '',
      sizeRange: '',
      serviceType: '',
      serviceColor: '',
      bendRadius: '',
      leadLength: '',
      angle: '',
      category: '',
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
      itemType: '',
      isEditViewSettings: false,
      isHanger: '',
      isSysQueConnectOn: false,
      offSetType: '',
      bendType: '',
      specId: ''
    }; 
    const i: number = 1;
    const $event = { itemData: { text: 'Download Latest Fitting' } };

    component.onContextMenuItemClick($event, item, i);

    expect(component.alertType).toBe(AlertType.Info);
    expect(component.loadingMessage).toBe(item.description);
  });

  //#region manage mode styling tests
  it('should have the category-container-manage-mode class when in manage mode', () => {
    component.manageMode = true;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-container'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-container');
    expect(className).toContain('category-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
     const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');

  });
  it('should not have the category-container-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-container'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-container');
    expect(className).not.toContain('category-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const display = window.getComputedStyle(element.nativeElement).display;
    expect(display).toEqual('block');
    const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
    expect(flexDirection).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');
    const marginTop = window.getComputedStyle(element.nativeElement).marginTop;
    expect(marginTop).toEqual('');
    const padding = window.getComputedStyle(element.nativeElement).padding;
    expect(padding).toEqual('');
  });

  it('should have the category-img-container-manage-mode class when in manage mode', () => {
    component.manageMode = true;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-img-container-manage-mode'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-img-container');
    expect(className).toContain('category-img-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const marginTop = window.getComputedStyle(element.nativeElement).marginTop;
    expect(marginTop).toEqual('');
  });

  it('should not have the category-img-container-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.category-img-container'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('category-img-container');
    expect(className).not.toContain('category-img-container-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const gap = window.getComputedStyle(element.nativeElement).gap;
    expect(gap).toEqual('');
    const display = window.getComputedStyle(element.nativeElement).display;
    expect(display).toEqual('block');
    const flexDirection = window.getComputedStyle(element.nativeElement).flexDirection;
    expect(flexDirection).toEqual('');
    const flexWrap = window.getComputedStyle(element.nativeElement).flexWrap;
    expect(flexWrap).toEqual('');
    const marginTop = window.getComputedStyle(element.nativeElement).marginTop;
    expect(marginTop).toEqual('');
    const overflowX = window.getComputedStyle(element.nativeElement).overflowX;
    expect(overflowX).toEqual('');
    const overflowY = window.getComputedStyle(element.nativeElement).overflowY;
    expect(overflowY).toEqual('');
    const maxHeight = window.getComputedStyle(element.nativeElement).maxHeight;
    expect(maxHeight).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const minHeight = window.getComputedStyle(element.nativeElement).minHeight;
    expect(minHeight).toEqual('');
  });

  it('should not have the mds-btn-img-manage-mode class when not in manage mode', () => {
    component.manageMode = false;
    fixture.detectChanges();
    const element = fixture.debugElement.query(By.css('.mds-btn-img'));
    expect(element).toBeTruthy();
    const className = element.nativeElement.className;
    expect(className).toContain('mds-btn-img');
    expect(className).not.toContain('mds-btn-img-manage-mode');
    //assert default values because Jest doesn't seem to be able to get the computed styles
    const width = window.getComputedStyle(element.nativeElement).width;
    expect(width).toEqual('');
    const height = window.getComputedStyle(element.nativeElement).height;
    expect(height).toEqual('');
    const position = window.getComputedStyle(element.nativeElement).position;
    expect(position).toEqual('');
  });
    //#endregion manage mode styling tests
});
