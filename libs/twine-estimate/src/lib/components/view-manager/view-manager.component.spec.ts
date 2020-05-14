import { SimpleChange } from '@angular/core';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { MatIconModule, MatIcon } from "@angular/material/icon";
import { TestHelper, MockMatIconComponent } from "../../../../../twine-libraries/src/test/TestHelper"
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from "@ngneat/transloco";
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';

import { ViewManagerComponent } from './view-manager.component';
import { TextInputErrorComponent } from "../../../../../twine-libraries/src/lib/common/textinput/TextInputErrorComponent";
import { ErrorMessagesComponent } from "../../../../../twine-libraries/src/lib/common/errormessages/ErrorMessagesComponent";

describe(ViewManagerComponent.name, () => {
  let component: ViewManagerComponent;
  let fixture: ComponentFixture<ViewManagerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, MatIconModule, TranslocoLocaleModule.init(), TranslocoTestingModule],
      declarations: [ ViewManagerComponent, TextInputErrorComponent, ErrorMessagesComponent ],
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

  it('should check onkeypress expand or collapse', () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressExpandOrCollapse(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeypressExpandOrCollapse(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });
  
  it('Should expend the inner view drop down on down arrow', () => {
    component.keyPath="viewId";
    component.textPath ="viewName";
    component.itemsSource = [{viewName: 'Takeoff', viewId: 'TrimbleSupplied.Takeoff'}, {viewName: 'All Details', viewId: 'TrimbleSupplied.All Details'}];
    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
    fixture.detectChanges();
    
    expect(component.visibleItems.length).toBe(2);
    expect(component.viewSections.length).toBe(1);
    expect(component.viewSections[0].isExpanded).toBeFalsy();
    expect(component.takeoffItem).toBeDefined();

    let element = document.getElementById('TrimbleSupplied-view')
    component.onKeyDown( {keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
    component.onKeyDown( {keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent);
    expect(element.focus).toBeTruthy();
  })

  it('Should shift focus on key up and down',() => {
    component.keyPath="viewId";
    component.textPath ="viewName";
    component.itemsSource = [{viewName: 'Takeoff', viewId: 'TrimbleSupplied.Takeoff'}, {viewName: 'All Details', viewId: 'TrimbleSupplied.All Details'}];
    component.ngOnChanges({ itemsSource: new SimpleChange(undefined, true, undefined) });
    fixture.detectChanges();

    component.onTabSelectItem({keyCode: Key.Down, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.visibleItems[0]);
    component.onTabSelectItem({keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent, component.visibleItems[0]);

    let element = document.getElementById('TrimbleSupplied-view');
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
});
