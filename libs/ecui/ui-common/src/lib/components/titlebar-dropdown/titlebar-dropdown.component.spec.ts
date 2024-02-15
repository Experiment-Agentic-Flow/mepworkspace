import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { TitleBarDropdownComponent } from './titlebar-dropdown.component';
import { Router } from '@angular/router';
import { Estimate } from '@hcworkspace/ecui/shared/estimates/feature';
import { UiCommonModule } from '../../ui-common.module';
import { ViewInfo, ViewInfoKeys, ViewInfoType } from '@hcworkspace/ecui/ui-common';

describe(TitleBarDropdownComponent.name, () => {
  let component: TitleBarDropdownComponent;
  let fixture: ComponentFixture<TitleBarDropdownComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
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
        UiCommonModule
      ],
      declarations: [TitleBarDropdownComponent],
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TitleBarDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('ngOnInit', () => {
    component.selectedItem = new Estimate('1', 'est');
    component.isHeader = true;
    component.ngOnInit();
    testNgOnChange();

    expect(component.iconClass).toBeDefined();
  });

  it('restrictDropDownClose', () => {
    const event = { stopPropagation: () => {} } as MouseEvent;
    const spy = spyOn(event, 'stopPropagation');
    component.restrictDropDownClose(event);
    expect(spy).toHaveBeenCalled();
  });

  xit('get border Bottom style', () => {
    expect(component.borderBottom).toBe('none');

    component.focused = true;
    // tslint:disable-next-line: no-unused-expression
    component.borderBottom;
    expect(component.borderBottom).toBe('2px solid #009AD9');

    const dropdownList = document.createElement('ul');
    dropdownList.classList.add('show');
    spyOn(document, 'getElementById')
      .withArgs(component.id + 'List')
      .and.returnValue(dropdownList as any);

    component.isHeader = true;
    component.onFocusOut(undefined);
    expect(component.focused).toBeFalsy();

    dropdownList.classList.remove('show');
    component.onFocusOut(undefined);
    expect(component.focused).toBeFalsy();

    component.isHeader = false;
    component.onFocusOut(undefined);
    expect(component.focused).toBeFalsy();
  });

  function testNgOnChange(extraItems?: any[]) {
    component.keyPath = 'id';
    component.textPath = 'name';
    component.itemsSource = [
      ViewInfo.create(ViewInfoType.TrimbleSupplied, ViewInfoKeys.Takeoff, ViewInfoKeys.Takeoff),
      ViewInfo.create(ViewInfoType.TrimbleSupplied, 'All Details', 'All Details')
    ];

    if (extraItems) {
      extraItems.forEach(ei => component.itemsSource.push(ei));
    }

    fixture.detectChanges();
  }

  xit('should navigate to estimate on clicking breadcrumb', () => {
    const router = TestBed.inject(Router);
    const route = spyOn(router, 'navigate');
    component.selectedItem = new Estimate('1', 'est');

    component.navigateBack();
    expect(route).toHaveBeenCalled();
  });

  it('navToEst', () => {
    component.selectedItem = new Estimate('1', 'est');
    expect(component.navigateToItem('1')).toBeUndefined();
    const dropdownList = document.createElement('ul');
    dropdownList.classList.add('show');
    const dropdownSpy = spyOn(document, 'getElementById').withArgs(component.id + 'List').and.returnValue(dropdownList as any);
    component.navigateToItem('2');
    expect(dropdownSpy).toHaveBeenCalled();
  });

  it('toggle Header Dropdown', () => {
    const dropdownList = document.createElement('ul');
    dropdownList.classList.add('show');
    spyOn(document, 'getElementById')
      .withArgs(component.id + 'List')
      .and.returnValue(dropdownList as any);

    component.toggleHeaderDropdown();
    expect(dropdownList.classList.contains('show')).toBeFalsy();
  });

  it('on dropdown Focus', () => {
    const focusSpy = spyOn(component.focus, 'emit');
    component.onFocus();
    expect(component.focused).toBeTruthy();
    expect(focusSpy).toHaveBeenCalled();
  });

  // it('on laguage change, do translation', () => {
  //   const translation = TestBed.inject(TranslocoService);
  //   spyOn(translation, 'translate').and.returnValue('test' as any);

  //   expect(component.translate('')).toEqual('test');
  // });

  it('on dropdown Focus Out', () => {
    component.id = 'toolbar';
    const divElem = document.createElement('div');
    divElem.id = 'toolbar';
    spyOn(document, 'getElementById')
      .withArgs(component.id)
      .and.returnValue(divElem as any);

    component.onFocusOut({
      preventDefault: () => {},
      stopPropagation: () => {},
      relatedTarget: divElem as EventTarget
    } as FocusEvent);
    expect(component.focused).toBeTruthy();
  });

  it('navback to parent', () => {
    const dropdownList = document.createElement('ul');
    dropdownList.classList.add('show');
    const dropdownSpy = spyOn(document, 'getElementById').withArgs(component.id + 'List').and.returnValue(dropdownList as any);
    component.navigateBack();
    expect(dropdownSpy).toHaveBeenCalled();
  });

  function getSectionTitle() {
    return document.getElementById(ViewInfoType.TrimbleSupplied + '-view');
  }

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
