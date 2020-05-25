import { SimpleChange } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../../../../twine-libraries/src/test/TestHelper"
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';

import { ViewInfoType, ViewInfoKeys } from "../estimate/spreadsheet/view/ViewInfo";
import { ViewManagerComponent } from './view-manager.component';
import { MoreKeys } from '@hcworkspace/twine-libraries';
import { EstimateView } from "../../models/estimate-model";
import { ViewOperationData } from "../../models/estimate-model";
import { TwineCommonModule } from '@hcworkspace/twine-libraries';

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
    testNgOnChange([new EstimateView(ViewInfoType.User, 'Copy of Takeoff', '1')]);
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

    component.onKeyUpItem({keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.visibleItems[0]);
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
    component.selectedValue = component.itemsSource[0].viewId;
    component.toggleSubMenu();

    expect(component.visibleSubItems.length).toBe(2);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.Default);
    expect(component.visibleSubItems[1].key).toBe(MoreKeys.Duplicate);

    component.edited = true;
    expect(component.visibleSubItems.length).toBe(3);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.SaveAs);
  });
  
  it('Should show sub-items properly for User view', () => {
    const ev = new EstimateView(ViewInfoType.User, 'Copy of Takeoff', '1');
    testNgOnChange([ev]);
    component.selectedValue = ev.viewId
    component.toggleSubMenu();

    expect(component.visibleSubItems.length).toBe(4);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.Default);
    expect(component.visibleSubItems[1].key).toBe(ViewInfoKeys.Rename);
    expect(component.visibleSubItems[2].key).toBe(MoreKeys.Duplicate);
    expect(component.visibleSubItems[3].key).toBe(MoreKeys.Delete);

    component.edited = true;
    expect(component.visibleSubItems.length).toBe(6);
    expect(component.visibleSubItems[0].key).toBe(ViewInfoKeys.Save);
    expect(component.visibleSubItems[1].key).toBe(ViewInfoKeys.SaveAs);
  });

  it('set viewManaged', () => {
    testNgOnChange();

    let vod = new ViewOperationData(MoreKeys.Duplicate);
    vod.oldView = new EstimateView(ViewInfoType.User, 'My Takeoff', '1');
    component.viewManaged = vod;

    expect(component.items.length).toBe(3);
    expect(component.viewSections.length).toBe(2);
    expect(component.viewSections[1].items.length).toBe(1);

    vod.operation = MoreKeys.Delete;
    component.viewManaged = vod;
    expect(component.viewSections[1].items.length).toBe(0);
    expect(component.items.length).toBe(2);

    // Re-add
    vod.operation = MoreKeys.Duplicate;
    component.viewManaged = vod;

    vod.operation = ViewInfoKeys.Rename;
    vod.newView = new EstimateView(ViewInfoType.User, 'Her Takeoff', '1');
    component.viewManaged = vod;
    expect(component.viewSections.length).toBe(2);
  });

  it('search', () => {
    testNgOnChange([new EstimateView(ViewInfoType.User, 'My Labor', '1')]);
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

  it('onKeyUpSearch', () => {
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
  });

  function testNgOnChange(extraItems?: any[]) {
    component.keyPath ="viewId";
    component.textPath ="viewName";
    component.itemsSource = [
      new EstimateView(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff),
      new EstimateView(ViewInfoType.TrimbleSupplied, 'All Details', 'All Details')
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
