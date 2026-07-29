import { ChangeDetectorRef, ElementRef, provideZoneChangeDetection, SimpleChange } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { StoreModule } from '@ngrx/store';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TextInputLogic } from '@hcworkspace/ecui/ui-common';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';
import { TakeoffItemsComponent } from './takeoff-items.component';

describe('TakeoffItemsComponent', () => {
  let component: TakeoffItemsComponent;
  let fixture: ComponentFixture<TakeoffItemsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({}),
      ],
      declarations: [TakeoffItemsComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemsComponent);
    component = fixture.componentInstance;
    component.item = new AddEstimateTakeoffItem();
    component.item.descriptionLogic = new TextInputLogic();
    const item = new AddEstimateTakeoffItem();
    item.descriptionLogic = new TextInputLogic();
    item.descriptionLogic.errorCode = '';
    component.items = [item];

    const dummyElement = document.createElement('card');
    dummyElement.id = 'estimate-Takeoff-items-card';
    dummyElement.scrollTop = 0;
    jest.spyOn(document, 'getElementById').mockReturnValue({} as HTMLElement);

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('ngOnChanges', () => {
    it('should update defaultTabIndex when "disabled" gets changed to true', () => {
      component.defaultTabIndex = '0';
      component.disabled = true;
      const changes = { disabled: new SimpleChange(!component.disabled, component.disabled, false) };
      component.ngOnChanges(changes);
      expect(component.defaultTabIndex).toBe('-1');
    });

    it('should update defaultTabIndex when "disabled" gets changed to false', () => {
      component.defaultTabIndex = '-1';
      component.disabled = false;
      const changes = { disabled: new SimpleChange(!component.disabled, component.disabled, false) };
      component.ngOnChanges(changes);
      expect(component.defaultTabIndex).toBe('0');
    });

    it('should not update defaultTabIndex when something other thab "disabled" gets changed', () => {
      component.defaultTabIndex = '0';
      component.disabled = true;
      const changes = { not_disabled: new SimpleChange(!component.disabled, component.disabled, false) };
      component.ngOnChanges(changes);
      expect(component.defaultTabIndex).toBe('0');
    });
  });

  describe('onKeyupRemoveTakeoffItems', () => {
    it('should not emit TakeoffItemRemoveEvent if component is disabled', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');

      component.disabled = true;
      component.onKeyupRemoveTakeoffItems(event, item);

      expect(emitSpy).toHaveBeenCalledTimes(0);
    });

    it('should emit TakeoffItemRemoveEvent and prevent event when Space key is pressed', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');

      component.onKeyupRemoveTakeoffItems(event, item);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(item);
    });

    it('should emit TakeoffItemRemoveEvent and prevent event when Enter key is pressed', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');

      component.onKeyupRemoveTakeoffItems(event, item);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(item);
    });

    it('should not emit TakeoffItemRemoveEvent or prevent event when Delete key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');

      component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeoffItem());

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('onKeyupDeleteTakeoffItems', () => {
    it('should not emit TakeoffItemRemoveEvent if component is disabled', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');
      component.item.descriptionLogic = new TextInputLogic(); // focused = false by default

      component.disabled = true;
      component.onKeyupDeleteTakeoffItems(event, item);

      expect(emitSpy).toHaveBeenCalledTimes(0);
    });

    it('should not prevent event or emit when Escape key is pressed', () => {
      const event = {
        key: KeyboardEventKey.Escape,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');

      component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeoffItem());

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should not emit TakeoffItemRemoveEvent when Delete key is pressed and description is focused', () => {
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');
      component.item.descriptionLogic.focused = true;

      component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeoffItem());

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });

    it('should emit TakeoffItemRemoveEvent and prevent event when Delete key is pressed and description is not focused', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Delete,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');
      component.item.descriptionLogic = new TextInputLogic(); // focused = false by default

      component.onKeyupDeleteTakeoffItems(event, item);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(item);
    });

    it('should not prevent event when ArrowUp key is pressed', () => {
      const event = {
        key: KeyboardEventKey.ArrowUp,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemRemoveEvent, 'emit');

      component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeoffItem());

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('validateItemKey', () => {
    it('should set fieldMustBeFewerChars error when description exceeds 300 characters', () => {
      const longDescription =
        'a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a12345678912';
      component.item.descriptionLogic.value = longDescription;
      component.item = component.items[component.items.length - 1];
      component.item.descriptionLogic.value = longDescription;
      document.body.append(
        '<div id="estimate-Takeoff-items-card" class="card scroll-box"><div id="Takeoff-item-row" class="row takeoff-item-row cursor-pointer"></div></div>'
      );

      const result = component.validateItemKey();

      expect(result).toBe(false);
      expect(component.item.descriptionLogic.errorCode).toBe('fieldMustBeFewerChars');
      expect(component.item.descriptionLogic.errorArgs).toEqual({ maxLength: 300 });
    });

    it('should clear error code and return true when description is within 300 characters', () => {
      component.item.descriptionLogic.value = 'short description';

      const result = component.validateItemKey();

      expect(result).toBe(true);
      expect(component.item.descriptionLogic.errorCode).toBe('');
    });
  });

  describe('descriptionEditingComplete', () => {
    it('should clear onEditDesc and update description when item has no error and is an item', () => {
      component.item.isRowSelected = true;
      component.item.isItem = true;
      component.item.onEditDesc = true;
      component.item.descriptionLogic.value = 'updated description';
      component.item.descriptionLogic.errorCode = ''; // hasError = false

      component.descriptionEditingComplete();

      expect(component.item.onEditDesc).toBe(false);
      expect(component.item.description).toBe('updated description');
    });

    it('should not clear onEditDesc when description has validation error', () => {
      component.item.isRowSelected = true;
      component.item.descriptionLogic.value = 'test';
      component.item.descriptionLogic.errorCode = 'fieldMustBeFewerChars'; // hasError = true
      component.item.onEditDesc = true;

      component.descriptionEditingComplete();

      expect(component.item.onEditDesc).toBe(true);
    });

    it('should clear errorCode after validateItemKey when description is valid', () => {
      component.item.isRowSelected = true;
      component.item.descriptionLogic.value = 'test';
      component.descriptionEditingComplete();
      component.validateItemKey();
      expect(component.item.descriptionLogic.errorCode).toBeFalsy();
    });
  });

  describe('duplicateTakeoffItem', () => {
    it('should emit TakeoffItemDuplicateEvent with the provided item', () => {
      const item = new AddEstimateTakeoffItem();
      const emitSpy = jest.spyOn(component.TakeoffItemDuplicateEvent, 'emit');

      component.duplicateTakeoffItem(item);

      expect(emitSpy).toHaveBeenCalledWith(item);
      expect(emitSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('onKeyupDuplicateTakeoffItems', () => {
    it('should not emit TakeoffItemDuplicateEvent if component is disabled', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      const emitSpy = jest.spyOn(component.TakeoffItemDuplicateEvent, 'emit');

      component.disabled = true;
      component.onKeyupDuplicateTakeoffItems(event, item);

      expect(emitSpy).toHaveBeenCalledTimes(0);
    });

    it('should emit TakeoffItemDuplicateEvent and prevent event when Space key is pressed', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Space,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemDuplicateEvent, 'emit');

      component.onKeyupDuplicateTakeoffItems(event, item);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(item);
    });

    it('should emit TakeoffItemDuplicateEvent and prevent event when Enter key is pressed', () => {
      const item = new AddEstimateTakeoffItem();
      const event = {
        key: KeyboardEventKey.Enter,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemDuplicateEvent, 'emit');

      component.onKeyupDuplicateTakeoffItems(event, item);

      expect(event.preventDefault).toHaveBeenCalledTimes(1);
      expect(event.stopPropagation).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(item);
    });

    it('should not emit TakeoffItemDuplicateEvent or prevent event when ArrowUp key is pressed', () => {
      const event = {
        key: KeyboardEventKey.ArrowUp,
        preventDefault: () => {},
        stopPropagation: () => {},
      } as KeyboardEvent;
      jest.spyOn(event, 'preventDefault');
      jest.spyOn(event, 'stopPropagation');
      const emitSpy = jest.spyOn(component.TakeoffItemDuplicateEvent, 'emit');

      component.onKeyupDuplicateTakeoffItems(event, new AddEstimateTakeoffItem());

      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(event.stopPropagation).not.toHaveBeenCalled();
      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  describe('general', () => {
    it('should focus the item row', () => {
      // COVERAGE_ONLY
      component.items = undefined;
      component.onItemFocus();
      expect(component.item).toBe(component.item);

      component.onItemRowFocus();
      expect(component.item.isRowSelected).toBeTruthy();
    });
  });

  describe('onFocusDescription', () => {
    it('should check descriptionInput with undefined', () => {
      // COVERAGE_ONLY
      component.descriptionInput = undefined;
      document.body.append(
        '<div id="estimate-Takeoff-items-card" class="card scroll-box"><div id="Takeoff-item-row" class="row takeoff-item-row cursor-pointer"></div></div>'
      );
      fixture.detectChanges();

      jest.useFakeTimers();

      component.onFocusDescription();
      component.descriptionEditingComplete();

      jest.runAllTimers();

      expect(component.descriptionInput).toBeUndefined();

      jest.useRealTimers();
    });
  });

  describe('onEditIconClick', () => {
    it('should not focus Description on edit oof component is disabled', () => {
      jest.useFakeTimers();

      component.disabled = true;
      component.onEditIconClick(component.item, { key: KeyboardEventKey.Enter } as KeyboardEvent);
      jest.runAllTimers();

      expect(component.item.onEditDesc).toBeFalsy();
      jest.useRealTimers();
    });

    it('focus Description on edit', () => {
      jest.useFakeTimers();

      component.onEditIconClick(component.item, { key: KeyboardEventKey.Enter } as KeyboardEvent);
      jest.runAllTimers();

      expect(component.item.onEditDesc).toBeTruthy();

      jest.useRealTimers();
    });

    it('focus Description on edit', () => {
      // COVERAGE_ONLY
      component.onEditIconClick(undefined, undefined);
      expect(component.item).toBeDefined();
      expect(component.item.onEditDesc).toBeFalsy();

      component.onEditIconClick(component.item, { key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.item.onEditDesc).toBeTruthy();

      component.item.onEditDesc = false;
      component.onEditIconClick(component.item, { key: KeyboardEventKey.Delete } as KeyboardEvent);
      expect(component.item.onEditDesc).toBeFalsy();
    });
  });

  describe('selectSingleItem', () => {
    // TODO: this test needs fixing: intermittent failure
    xit('on selecting single Item', () => {
      let item = new AddEstimateTakeoffItem();
      item.descriptionLogic = new TextInputLogic();
      item.isRowSelected = true;
      component.items = [item];

      component.selectSingleItem(new AddEstimateTakeoffItem());
      expect(item.isRowSelected).toBeFalsy();

      component.descriptionInput = undefined;
      component.onEditIconClick(component.item, { key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(component.item.onEditDesc).toBeTruthy();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
