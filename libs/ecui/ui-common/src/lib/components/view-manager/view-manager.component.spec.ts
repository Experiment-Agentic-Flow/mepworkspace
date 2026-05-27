import { SimpleChange, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { UserAppDataViewModel } from '@hcworkspace/ecui/ui-common-model';
import { KeyboardEventKey } from '../common/keyboard';
import { MoreKeys } from '../more-menu/more-menu.component';
import { StateService } from '../../application-services/state.service';
import { UiCommonModule } from '../../ui-common.module';
import { ViewInfo, ViewInfoKeys, ViewInfoOperations, ViewInfoType } from '../../view/view-info';
import { ViewOperationData } from '../../view/view-info';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TestHelper } from '../../test-helper';
import { of } from 'rxjs';
import { ViewManagerComponent } from './view-manager.component';
import { ViewItem } from './view-item';
import { ViewSection } from './view-section';
import { UserAppSettingManager } from '@hcworkspace/ecui/ui-common';

describe(ViewManagerComponent.name, () => {
  let component: ViewManagerComponent;
  let fixture: ComponentFixture<ViewManagerComponent>;

  const userAppSettingManagerStub = <any>{
    getSettingByKeys: () => {
      return of({});
    },
    setSettingByKeys: () => {},
  };

  const stateServiceStub = <any>{
    get userSettings$() {
      return of({ value: {} });
    },
    saveUserSettings: (value: any) => {},
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ViewManagerComponent,
        FormsModule,
        RouterTestingModule,
        TranslocoLocaleModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        UiCommonModule,
      ],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: UserAppSettingManager, useFactory: () => userAppSettingManagerStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewManagerComponent);
    component = fixture.componentInstance;
    component.id = 'vm';
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('ngOnInit', () => {
      const pinnedViews = [{ type: ViewInfoType.TrimbleSupplied, name: 'All Details' }];

      const userAppSettingManager = TestBed.inject(UserAppSettingManager);
      const spy = jest.spyOn(userAppSettingManager, 'getSettingByKeys').mockReturnValue(of({ pinnedViews: pinnedViews}) as any);

      component.ngOnInit();
      testNgOnChange();

      expect(component.visibleItems.length).toBe(2);
      expect(component.viewSections.length).toBeGreaterThanOrEqual(1);
      expect(component.viewSections.length).toBeLessThanOrEqual(3);

      expect(component.viewSections[0].isExpanded).toBeFalsy();
      expect(spy).toHaveBeenCalled();

      expect(component.visibleSubItems.length).toBe(3);
      expect(component.visibleSubItems[0].key).toBe(ViewInfoOperations.Default);
      expect(component.visibleSubItems[1].key).toBe(MoreKeys.Duplicate);
      expect(component.visibleSubItems[2].key).toBe(MoreKeys.Pin);

      const section = new ViewSection();
      section.focused = true;
      expect(section.backColor).toBe('#e2e2e7');
    });

    it('should not show default view for ItemTotalsByWbs', () => {
      testNgOnChange([
        ViewInfo.create(
          ViewInfoType.TrimbleSupplied,
          ViewInfoKeys.ItemTotalsByWbs,
          ViewInfoKeys.ItemTotalsByWbs,
          ViewInfoKeys.ItemTotalsByWbs
        ),
      ]);
      component.ngOnInit();
      expect(component.visibleSubItems.length).toBe(2);
      expect(component.visibleSubItems[0].key).toBe(MoreKeys.Duplicate);
      expect(component.visibleSubItems[1].key).toBe(MoreKeys.Pin);
    });
  });

  describe('general', () => {
    it('Should focus properly', () => {
      testNgOnChange([ViewInfo.create(ViewInfoType.User, 'Copy of Takeoff', '1')]);
      component.onFocus();
      expect(component.viewSections[0].isExpanded).toBeFalsy();
      expect(component.viewSections[1].isExpanded).toBeFalsy();

      component.toggleExpandView(component.viewSections[0]);
      expect(component.viewSections[0].isExpanded).toBeTruthy();
      expect(component.viewSections[1].isExpanded).toBeFalsy();

      component.toggleExpandView(component.viewSections[1]);
      expect(component.viewSections[1].isExpanded).toBeTruthy();
      expect(component.viewSections[0].isExpanded).toBeFalsy();

      const event = { stopPropagation: () => {} } as MouseEvent;
      component.toggleExpandView(component.viewSections[0], event);

      component.onFocus();
      expect(component.viewSections[0].isExpanded).toBeFalsy();
      expect(component.viewSections[1].isExpanded).toBeFalsy();

      component.toggleSubMenu();
      component.onFocus();
    });
  });

  describe('onKeyUpItem', () => {
    it('Should shift focus on key up and down', () => {
      testNgOnChange();
      component.onKeyUpItem(
        { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.visibleItems[0] as ViewItem
      );

      component.onKeyUpItem(
        { key: KeyboardEventKey.ArrowDown, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.visibleItems[0] as ViewItem
      );

      document.activeElement.id = 'takeoff-id';
      component.onKeyUpItem(
        { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.visibleItems[0] as ViewItem
      );

      document.activeElement.id = 'takeoff-list';
      component.onKeyUpItem(
        { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent,
        component.visibleItems[0] as ViewItem
      );

      const element = getSectionTitle();
      expect(element.focus).toBeTruthy();
    });
  });

  describe('edited', () => {
    it('Should show/hide edited for view', () => {
      expect(component.edited).toBeFalsy();
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.cantHaveIds(['edited'])).toEqual([]);

      component.edited = true;
      fixture.detectChanges();
      expect(helper.mustHaveIds(['edited'])).toEqual([]);
    });
  });

  describe('toggleSubMenu', () => {
    it('Should show sub-items properly for TWINE view', () => {
      testNgOnChange();
      component.selectedValue = component.itemsSource[0].id;
      const event = { stopPropagation: () => {}, preventDefault: () => {} } as MouseEvent;
      component.toggleSubMenu(event);

      expect(component.selectedValue).toBe(component.itemsSource[0].id);
      expect(component.visibleSubItems.length).toBe(3);
      expect(component.visibleSubItems[0].key).toBe(ViewInfoOperations.Default);
      expect(component.visibleSubItems[1].key).toBe(MoreKeys.Duplicate);

      component.edited = true;
      fixture.detectChanges();
      expect(component.visibleSubItems.length).toBe(3);
      expect(component.visibleSubItems[0].key).toBe(ViewInfoOperations.SaveAs);
    });

    it('Should show sub-items properly for User view', () => {
      const extra = ViewInfo.create(ViewInfoType.User, 'Copy of Takeoff', '1');
      testNgOnChange([extra]);
      component.selectedValue = extra.id;
      component.toggleSubMenu();

      expect(component.visibleSubItems.length).toBe(5);
      expect(component.visibleSubItems[0].key).toBe(ViewInfoOperations.Default);
      expect(component.visibleSubItems[1].key).toBe(ViewInfoOperations.Rename);
      expect(component.visibleSubItems[2].key).toBe(MoreKeys.Duplicate);
      expect(component.visibleSubItems[3].key).toBe(MoreKeys.Delete);
      expect(component.visibleSubItems[4].key).toBe(MoreKeys.Pin);

      component.edited = true;
      expect(component.visibleSubItems.length).toBe(5);
      expect(component.visibleSubItems[0].key).toBe(ViewInfoOperations.Save);
      expect(component.visibleSubItems[1].key).toBe(ViewInfoOperations.SaveAs);
    });
  });

  describe('viewManaged', () => {
    it('set viewManaged', () => {
      testNgOnChange();

      let vod = new ViewOperationData(MoreKeys.Duplicate);
      vod.view = component.itemsSource[0];
      vod.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '1');
      component.viewManaged = vod;

      expect(component.items.length).toBe(3);
      expect(component.viewSections.length).toBeGreaterThanOrEqual(2);
      expect(component.viewSections.length).toBeLessThanOrEqual(3);
      expect(component.viewSections.last().items.length).toBe(1);

      const clone = vod.clone;
      vod = new ViewOperationData(MoreKeys.Delete);
      vod.view = clone;
      component.viewManaged = vod;
      expect(component.viewSections.last().items.length).toBe(0);
      expect(component.items.length).toBe(2);

      // Re-add and select
      vod = new ViewOperationData(MoreKeys.Duplicate);
      vod.view = component.itemsSource[0];
      vod.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '1');
      component.viewManaged = vod;

      component.selectedValue = vod.clone.id;
      expect(component.selectedItem).toBeDefined();
      expect(component.selectedItem.text).toBe(vod.clone.name);

      vod = new ViewOperationData(ViewInfoOperations.Rename);
      vod.view = ViewInfo.create(ViewInfoType.User, 'Her Takeoff', '1');

      component.viewManaged = vod;

      // this depends on whether WBSQunatities are turned on
      expect(component.viewSections.length).toBeGreaterThanOrEqual(2);
      expect(component.viewSections.length).toBeLessThanOrEqual(3);

      expect(component.selectedItem.text).toBe(vod.view.name);
    });
  });

  describe('onSearching', () => {
    it('search', () => {
      testNgOnChange([ViewInfo.create(ViewInfoType.User, 'My Labor', '1')]);
      expect(component.isSearching).toBeFalsy();

      component.onSearching('a');
      fixture.detectChanges();

      expect(component.isSearching).toBeTruthy();
      expect(component.visibleItems.length).toBe(3);

      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['search-result'])).toEqual([]);
      expect(helper.cantHaveIds(['takeoff-list', 'TrimbleSupplied-view', 'User-view'])).toEqual([]);

      component.onSearching('ab');
      fixture.detectChanges();
      expect(component.visibleItems.length).toBe(1);

      component.onSearchCleared();
      fixture.detectChanges();
      expect(component.isSearching).toBeFalsy();
      expect(component.visibleItems.length).toBe(3);
    });

    it('onSearching and onSearchCleared', () => {
      component.items = undefined;
      component.onSearching('test');
      expect(component.isSearching).toBe(true);

      component.onSearchCleared();
      expect(component.isSearching).toBe(false);
    });
  });

  describe('onKeyDownSubMenu', () => {
    it('onKeyDownSubMenu', () => {
      document.activeElement.id = 'default';
      component.onKeyDownSubMenu({
        key: KeyboardEventKey.ArrowDown,
        stopImmediatePropagation: () => {},
      } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();

      document.activeElement.id = 'duplicate';
      component.onKeyDownSubMenu({
        key: KeyboardEventKey.ArrowDown,
        stopImmediatePropagation: () => {},
      } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();

      component.onKeyDownSubMenu({ key: KeyboardEventKey.Tab, stopImmediatePropagation: () => {} } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();

      component.onKeyDownSubMenu({ key: KeyboardEventKey.ArrowUp, stopImmediatePropagation: () => {} } as KeyboardEvent);
      expect(document.getElementById('manage-view').focus).toBeTruthy();
    });
  });

  describe('onKeyDownManageView', () => {
    it('onKeyDownManageView', () => {
      document.activeElement.id = 'manage-view';
      component.onKeyDownManageView({
        key: KeyboardEventKey.ArrowUp,
        stopImmediatePropagation: () => {},
      } as KeyboardEvent);

      document.activeElement.id = 'default';
      component.onKeyDownManageView({
        key: KeyboardEventKey.ArrowDown,
        stopImmediatePropagation: () => {},
      } as KeyboardEvent);

      document.activeElement.id = 'manage-view';
      component.onKeyDownManageView({
        key: KeyboardEventKey.ArrowDown,
        stopImmediatePropagation: () => {},
      } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();
    });
  });

  describe('onKeyDownSearch', () => {
    it('onKeyDownSearch', () => {
      document.activeElement.id = 'search-input';
      component.isSearching = true;
      component.onKeyDownSearch({ key: KeyboardEventKey.ArrowDown, stopImmediatePropagation: () => {} } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();

      component.onKeyDownSearch({ key: KeyboardEventKey.ArrowUp, stopImmediatePropagation: () => {} } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();

      // component.isSearching = false;
      // component.onKeyDownSearch({ keyCode: Key.Down, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
      // expect(document.activeElement.id).toBe('takeoff-list');
    });

    it('onKeyDownSearch1', () => {
      document.activeElement.id = 'search';
      component.isSearching = false;
      component.onKeyDownSearch({ key: KeyboardEventKey.ArrowDown, stopImmediatePropagation: () => {} } as KeyboardEvent);
      expect(document.activeElement.id !== '').toBeTruthy();
    });
  });

  describe('toggleMenu', () => {
    it('toggleMenu', () => {
      testNgOnChange([ViewInfo.create(ViewInfoType.User, 'My Labor', '1')]);

      component.search.input = 'Hi';
      component.toggleMenu();
      expect(component.search.input).toBe('');
    });
  });

  describe('subMenuClicked', () => {
    it('subMenuClicked', () => {
      const spy = jest.spyOn(component.onSubItem, 'emit');
      component.subMenuClicked('');
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('itemClicked', () => {
    it('itemClicked', () => {
      component.edited = true;
      const spy = jest.spyOn(component.promptSave, 'emit');
      component.itemClicked({ key: '' } as ViewItem);
      expect(spy).toHaveBeenCalled();

      component.edited = false;
      const spy1 = jest.spyOn(component.onItem, 'next');
      component.itemClicked({ key: '' } as ViewItem);
      expect(spy1).toHaveBeenCalled();
    });
  });

  describe('restrictDropDownClose', () => {
    it('restrictDropDownClose', () => {
      const event = { stopPropagation: () => {} } as MouseEvent;
      const spy = jest.spyOn(event, 'stopPropagation');
      component.restrictDropDownClose(event);
      expect(spy).toHaveBeenCalled();
    });
  });

  describe('onFocusOut', () => {
    it('borderBottom', () => {
      component.focused = true;
      expect(component.borderBottom).toBe('2px solid #009AD9');

      // let dropdownList = document.createElement('ul');
      // dropdownList.classList.add('show');
      // document.getElementById = jest.fn().mockReturnValue(dropdownList);

      component.onFocusOut(undefined);
      expect(component.focused).toBeFalsy();

      component.onFocusOut(<any>{ relatedTarget: null });

      const relatedTarget = document.createElement('div');
      component.onFocusOut(<any>{ relatedTarget: relatedTarget });

      const event = <any>{
        stopPropagation: () => {},
        preventDefault: () => {},
        relatedTarget: document.getElementById('vmSel'),
      };
      component.onFocusOut(event);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
  /*it('onKeyUpSearch', () => {
    testNgOnChange();
    document.getElementById('search-input').focus();
    component.onKeyUpSearch({keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
    expect(document.activeElement.id).toBe('manage-view');

    document.getElementById('search-input').focus();
    component.search.input = 'a';
    fixture.detectChanges();

    expect(component.isSearching).toBeTruthy();
    component.onKeyUpSearch({keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
    expect(document.activeElement.id).toBe('');
  });*/

  function testNgOnChange(extraItems?: any[]) {
    const pinnedViews = [{ type: ViewInfoType.TrimbleSupplied, name: 'All Details', id: 'All Details' }];

    component.itemsSource = [
      ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff),
      ViewInfo.create(ViewInfoType.TrimbleSupplied, 'All Details', 'All Details'),
    ];
    component.selectedItem = component.itemsSource[0];

    if (extraItems) {
      extraItems.forEach((ei) => component.itemsSource.push(ei));
    }
    component.includeTotalsByWbsSection = true;
    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
    expect(component.viewSections[0].viewType).toBe(ViewInfoType.TrimbleSupplied);

    component.includeTotalsByWbsSection = false;
    component.selectedItem = undefined;
    component.selectedValue = component.itemsSource[0];
    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, false, undefined) });
    expect(component.selectedValue).toBeDefined();

    component.selectedValue = undefined;
    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
    fixture.detectChanges();

    const ItemTotalsByWbs = [
      ViewInfo.create(
        ViewInfoType.TrimbleSupplied,
        ViewInfoKeys.ItemTotalsByWbs,
        ViewInfoKeys.ItemTotalsByWbs,
        ViewInfoKeys.ItemTotalsByWbs
      ),
    ];
    component.selectedItem = ItemTotalsByWbs[0];
    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
  }

  function getSectionTitle() {
    return document.getElementById(ViewInfoType.TrimbleSupplied + '-view');
  }
});
