import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';

import { TitleBarDropdownComponent } from './titlebar-dropdown.component';
import { Router } from '@angular/router';
import { UiCommonModule } from '../../ui-common.module';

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
    jest.resetAllMocks();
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
    it('should set iconClass to header-icon when isHeader is true', () => {
      component.isHeader = true;
      component.ngOnInit();

      expect(component.iconClass).toBe('header-icon');
    });

    it('should not change iconClass when isHeader is false', () => {
      const defaultIconClass = component.iconClass;
      component.isHeader = false;
      component.ngOnInit();

      expect(component.iconClass).toBe(defaultIconClass);
    });
  });

  describe('restrictDropDownClose', () => {
    it('should stop event propagation when restrictDropDownClose is called', () => {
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
    it('should not emit idSelected when navigating to the currently selected item', () => {
      component.selectedItem = { id: '1', name: 'est' };
      const emitSpy = jest.spyOn(component.idSelected, 'emit');

      expect(component.navigateToItem('1')).toBeUndefined();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit idSelected and remove show class when navigating to a different item', () => {
      component.selectedItem = { id: '1', name: 'est' };
      const emitSpy = jest.spyOn(component.idSelected, 'emit');
      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);

      component.navigateToItem('2');

      expect(emitSpy).toHaveBeenCalledWith('2');
      expect(dropdownList.classList.contains('show')).toBeFalsy();
    });
  });

  describe('toggleHeaderDropdown', () => {
    it('should remove show class when toggleHeaderDropdown is called and dropdown is visible', () => {
      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);

      component.toggleHeaderDropdown();
      expect(dropdownList.classList.contains('show')).toBeFalsy();
    });

    it('should add show class when toggleHeaderDropdown is called and dropdown is hidden', () => {
      const dropdownList = document.createElement('ul');
      jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);

      component.toggleHeaderDropdown();
      expect(dropdownList.classList.contains('show')).toBeTruthy();
    });
  });

  describe('onFocus', () => {
    it('should set focused to true and emit focus event when onFocus is called', () => {
      const focusSpy = jest.spyOn(component.focus, 'emit');
      component.onFocus();
      expect(component.focused).toBeTruthy();
      expect(focusSpy).toHaveBeenCalled();
    });
  });

  describe('onFocusOut', () => {
    it('should keep focused true and not emit focusout when relatedTarget is inside the component', () => {
      component.id = 'toolbar';
      const divElem = document.createElement('div');
      divElem.id = 'toolbar';
      jest.spyOn(document, 'getElementById').mockReturnValue(divElem as any);
      const focusoutSpy = jest.spyOn(component.focusout, 'emit');

      component.onFocusOut({
        preventDefault: () => {},
        stopPropagation: () => {},
        relatedTarget: divElem as EventTarget
      } as FocusEvent);

      expect(component.focused).toBeTruthy();
      expect(focusoutSpy).not.toHaveBeenCalled();
    });

    it('should set focused to false and emit focusout when relatedTarget is outside the component', () => {
      component.id = 'toolbar';
      const containerElem = document.createElement('div');
      containerElem.id = 'toolbar';
      jest.spyOn(document, 'getElementById').mockReturnValue(containerElem as any);
      const focusoutSpy = jest.spyOn(component.focusout, 'emit');
      const outsideElem = document.createElement('button');

      component.onFocusOut({
        preventDefault: () => {},
        stopPropagation: () => {},
        relatedTarget: outsideElem as EventTarget
      } as FocusEvent);

      expect(component.focused).toBeFalsy();
      expect(focusoutSpy).toHaveBeenCalled();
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

    it('should emit backSelected and remove show class when navigateBack is called', () => {
      const backSelectedSpy = jest.spyOn(component.backSelected, 'emit');
      const dropdownList = document.createElement('ul');
      dropdownList.classList.add('show');
      jest.spyOn(document, 'getElementById').mockReturnValue(dropdownList as any);

      component.navigateBack();

      expect(backSelectedSpy).toHaveBeenCalled();
      expect(dropdownList.classList.contains('show')).toBeFalsy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
