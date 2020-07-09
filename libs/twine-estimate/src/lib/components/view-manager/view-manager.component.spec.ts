import { SimpleChange } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../../../../twine-libraries/src/test/TestHelper"
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';

import { ViewInfo, ViewInfoType, ViewInfoKeys , ViewOperationData} from "../estimate/spreadsheet/view/ViewInfo";
import { ViewManagerComponent } from './view-manager.component';
import { MoreKeys, TwineCommonModule, BsBaseItem } from '@hcworkspace/twine-libraries';

describe(ViewManagerComponent.name, () => {
  let component: ViewManagerComponent;
  let fixture: ComponentFixture<ViewManagerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, MatIconModule, TranslocoLocaleModule.init(), TranslocoTestingModule, TwineCommonModule],
      declarations: [ ViewManagerComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} }
      ]
    })
    .overrideModule(MatIconModule, {
      remove: {
        declarations: [MatIcon],
        exports: [MatIcon]
      },
      add: {
        declarations: [MockMatIconComponent],
        exports: [MockMatIconComponent]
      }
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewManagerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit', () => {
    testNgOnChange();
    
    expect(component.visibleItems.length).toBe(2);
    expect(component.viewSections.length).toBe(1);
    expect(component.viewSections[0].isExpanded).toBeFalsy();
    expect(component.takeoffItem).toBeDefined();
  });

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

    component.onFocus();
    expect(component.viewSections[0].isExpanded).toBeFalsy();
    expect(component.viewSections[1].isExpanded).toBeFalsy();
  });

  it('Should shift focus on key up and down',() => {
    testNgOnChange();
    component.onKeyUpItem({keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.visibleItems[0]);

    component.onKeyUpItem({keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.visibleItems[0]);

    document.activeElement.id = 'takeoff-list';
    component.onKeyUpItem({keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.visibleItems[0]);

    let element = getSectionTitle();
    expect(element.focus).toBeTruthy();
  })

  it('Should show/hide edited for view', () => {
    expect(component.edited).toBeFalsy();
    const helper = new TestHelper(fixture.debugElement);
    helper.cantHaveIds(['edited']);

    component.edited = true;
    fixture.detectChanges();
    helper.mustHaveIds(['edited']);
  });

  it('Should show sub-items properly for TWINE view', () => {
    testNgOnChange();
    component.selectedValue = component.itemsSource[0].id;
    component.toggleSubMenu();

    expect(component.visibleSubItems.length).toBe(2);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.Default);
    expect(component.visibleSubItems[1].key).toBe(MoreKeys.Duplicate);

    component.edited = true;
    fixture.detectChanges();
    expect(component.visibleSubItems.length).toBe(2);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.SaveAs);
  });
  
  it('Should show sub-items properly for User view', () => {
    let extra = ViewInfo.create(ViewInfoType.User, 'Copy of Takeoff', '1');
    testNgOnChange([extra]);
    component.selectedValue = extra.id
    component.toggleSubMenu();

    expect(component.visibleSubItems.length).toBe(4);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.Default);
    expect(component.visibleSubItems[1].key).toBe(ViewInfoKeys.Rename);
    expect(component.visibleSubItems[2].key).toBe(MoreKeys.Duplicate);
    expect(component.visibleSubItems[3].key).toBe(MoreKeys.Delete);

    component.edited = true;
    expect(component.visibleSubItems.length).toBe(4);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.Save);
    expect(component.visibleSubItems[1].key).toBe(ViewInfoKeys.SaveAs);
  });

  it('set viewManaged', () => {
    testNgOnChange();

    let vod = new ViewOperationData(MoreKeys.Duplicate);
    vod.view = component.itemsSource[0];
    vod.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '1');
    component.viewManaged = vod;

    expect(component.items.length).toBe(3);
    expect(component.viewSections.length).toBe(2);
    expect(component.viewSections[1].items.length).toBe(1);

    let clone = vod.clone;
    vod = new ViewOperationData(MoreKeys.Delete);
    vod.view = clone;
    component.viewManaged = vod;
    expect(component.viewSections[1].items.length).toBe(0);
    expect(component.items.length).toBe(2);

    // Re-add and select
    vod = new ViewOperationData(MoreKeys.Duplicate);
    vod.view = component.itemsSource[0];
    vod.clone = ViewInfo.create(ViewInfoType.User, 'My Takeoff', '1');
    component.viewManaged = vod;

    component.selectedValue = vod.clone.id;
    expect(component.selectedItem).toBeDefined();
    expect(component.selectedItem.text).toBe(vod.clone.name);

    vod = new ViewOperationData(ViewInfoKeys.Rename);
    vod.view = ViewInfo.create(ViewInfoType.User, 'Her Takeoff', '1');

    component.viewManaged = vod;
    expect(component.viewSections.length).toBe(2);
    expect(component.selectedItem.text).toBe(vod.view.name);
  });

  it('search', () => {
    testNgOnChange([ViewInfo.create(ViewInfoType.User, 'My Labor', '1')]);
    expect(component.isSearching).toBeFalsy();

    component.onSearching('a');
    fixture.detectChanges();

    expect(component.isSearching).toBeTruthy();
    expect(component.visibleItems.length).toBe(3);

    const helper = new TestHelper(fixture.debugElement);
    helper.mustHaveIds(['search-result']);
    helper.cantHaveIds(['takeoff-list', 'TrimbleSupplied-view', 'User-view']);

    component.onSearching('ab');
    fixture.detectChanges();
    expect(component.visibleItems.length).toBe(1);

    component.onSearchCleared();
    fixture.detectChanges();
    expect(component.isSearching).toBeFalsy();
    expect(component.visibleItems.length).toBe(3);
  });

  it('onKeyDownSubMenu',()=>{
    document.activeElement.id= "default";
    component.onKeyDownSubMenu({ keyCode: Key.Down, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
    expect(document.activeElement.id != "").toBeTruthy();

    document.activeElement.id= "duplicate";
    component.onKeyDownSubMenu({ keyCode: Key.Up, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
    expect(document.activeElement.id != "").toBeTruthy();
  })

  it('onKeyDownManageView',()=>{
    document.activeElement.id= "manage-view";
    component.onKeyDownManageView({ keyCode: Key.Up, stopImmediatePropagation: ()=>{}} as KeyboardEvent);

    document.activeElement.id= "default";
    component.onKeyDownManageView({ keyCode: Key.Down, stopImmediatePropagation: ()=>{}} as KeyboardEvent);

    document.activeElement.id= "manage-view";
    component.onKeyDownManageView({ keyCode: Key.Down, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
    expect(document.activeElement.id).toBe('search-input');
  })

  it('onKeyDownSearch',()=>{
    document.activeElement.id= "search-input";
    component.isSearching=true;
    component.onKeyDownSearch({ keyCode: Key.Down, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
    expect(document.activeElement.id != "").toBeTruthy();

    component.onKeyDownSearch({ keyCode: Key.Up, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
    expect(document.activeElement.id).toBe('manage-view');

    
    // component.isSearching = false;
    // component.onKeyDownSearch({ keyCode: Key.Down, stopImmediatePropagation: ()=>{}} as KeyboardEvent);
    // expect(document.activeElement.id).toBe('takeoff-list');

  })

  it('toggleMenu',()=>{
    testNgOnChange([ViewInfo.create(ViewInfoType.User, 'My Labor', '1')]);

    component.search.input = 'Hi';
    component.toggleMenu();
    expect(component.search.input).toBe('');
  })

  it('subMenuClicked',()=>{
    let spy = spyOn(component.onSubItem,'emit');
    component.subMenuClicked('');
    expect(spy).toHaveBeenCalled();
  })

  it('itemClicked',()=>{
    component.edited= true;
    let spy= spyOn(component.promptSave, 'emit');
    component.itemClicked({key:''} as BsBaseItem);
    expect(spy).toHaveBeenCalled();

    component.edited= false;
    let spy1= spyOn(component.onItem, 'next');
    component.itemClicked({key:''} as BsBaseItem);
    expect(spy1).toHaveBeenCalled();
  })

  it('restrictDropDownClose',()=>{
    let event= { stopPropagation:()=>{}} as MouseEvent;
    let spy= spyOn(event,'stopPropagation');
    component.restrictDropDownClose(event);
    expect(spy).toHaveBeenCalled();

  })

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
    component.keyPath ="id";
    component.textPath ="name";
    component.itemsSource = [
      ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff),
      ViewInfo.create(ViewInfoType.TrimbleSupplied, 'All Details', 'All Details')
    ];

    if (extraItems) {
      extraItems.forEach(ei => component.itemsSource.push(ei));
    }

    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
    fixture.detectChanges();
  }

  function getSectionTitle() {
    return document.getElementById(ViewInfoType.TrimbleSupplied + '-view');    
  }
});
