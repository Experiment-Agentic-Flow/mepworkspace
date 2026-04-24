import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { TitleBarDropdownComponent } from './titlebar-dropdown.component';
import { Router } from '@angular/router';
import { UiCommonModule } from '../../ui-common.module';
import { ViewInfo, ViewInfoKeys, ViewInfoType } from '../../view/view-info';

describe(TitleBarDropdownComponent.name, () => {
  let component: TitleBarDropdownComponent;
  let fixture: ComponentFixture<TitleBarDropdownComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TitleBarDropdownComponent,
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
      providers: [
        provideZoneChangeDetection()
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TitleBarDropdownComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnInit', () => {
    it('ngOnInit', () => {
      component.selectedItem = {
        id: '1',
        name: 'est'
      };
      component.isHeader = true;
      component.ngOnInit();
      testNgOnChange();

      expect(component.iconClass).toBeDefined();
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

  describe('borderBottom', () => {
    xit('get border Bottom style', () => {
      expect(component.borderBottom).toBe('none');

      component.focused = true;
      component.borderBottom;
      expect(component.borderBottom).toBe('2px solid #009AD9');

      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);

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
  });

  describe('navigateToItem', () => {
    it('navToEst', () => {
      component.selectedItem = {
        id: '1',
        name: 'est'
      };
      expect(component.navigateToItem('1')).toBeUndefined();
      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      const dropdownSpy = jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);
      component.navigateToItem('2');
      expect(dropdownSpy).toHaveBeenCalled();
    });
  });

  describe('toggleHeaderDropdown', () => {
    it('toggle Header Dropdown', () => {
      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);

      component.toggleHeaderDropdown();
      expect(dropdownList.classList.contains('show')).toBeFalsy();
    });
  });

  describe('onFocus', () => {
    it('on dropdown Focus', () => {
      const focusSpy = jest.spyOn(component.focus, 'emit');
      component.onFocus();
      expect(component.focused).toBeTruthy();
      expect(focusSpy).toHaveBeenCalled();
    });
  });

  describe('onFocusOut', () => {
    it('on dropdown Focus Out', () => {
      component.id = 'toolbar';
      const divElem = document.createElement('div');
      divElem.id = 'toolbar';
      jest.spyOn(document, 'getElementById').mockReturnValue(divElem as any);

      component.onFocusOut({
        preventDefault: () => {},
        stopPropagation: () => {},
        relatedTarget: divElem as EventTarget
      } as FocusEvent);
      expect(component.focused).toBeTruthy();
    });
  });

  describe('navigateBack', () => {
    xit('should navigate to estimate on clicking breadcrumb', () => {
      const router = TestBed.inject(Router);
      const route = jest.spyOn(router, 'navigate');
      component.selectedItem = {
        id: '1',
        name: 'est'
      };

      component.navigateBack();
      expect(route).toHaveBeenCalled();
    });

    it('navback to parent', () => {
      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      const dropdownSpy = jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);
      component.navigateBack();
      expect(dropdownSpy).toHaveBeenCalled();
    });
  });

  // helper functions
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

  function getSectionTitle() {
    return document.getElementById(ViewInfoType.TrimbleSupplied + '-view');
  }

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
