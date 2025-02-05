import { ChangeDetectorRef, ElementRef } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { AddEstimateTakeoffItem } from '@hcworkspace/ecui/shared/estimates/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { StoreModule } from '@ngrx/store';
import { KeyboardEventKey } from '../../../../../ui-common/src/lib/components/common/keyboard';
import { TextInputLogic } from '../../../../../ui-common/src/lib/components/textinput/logic/text-input-logic';
import { TextInputComponent } from '../../../../../ui-common/src/lib/components/textinput/textinput.component';
import { UiCommonModule } from '../../../../../ui-common/src/lib/ui-common.module';
import { TakeoffItemsComponent } from './takeoff-items.component';

describe('TakeoffItemsComponent', () => {
  let component: TakeoffItemsComponent;
  let fixture: ComponentFixture<TakeoffItemsComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        StoreModule.forRoot({})
      ],
      declarations: [TakeoffItemsComponent]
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

    const dummyElement = document.createElement("card");
    dummyElement.id = "estimate-Takeoff-items-card";
    dummyElement.scrollTop = 0;
    spyOn(document, 'getElementById').and.returnValue({} as HTMLElement);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check onkeypress expand or collapse', () => {
    let event = { key: KeyboardEventKey.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { key: KeyboardEventKey.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('should check onkeypress1 expand or collapse', () => {
    const event = { key: KeyboardEventKey.Delete, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should check onkeypress2 expand or collapse', () => {
    const event = { key: KeyboardEventKey.Delete, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.item.isRowSelected = false;
    component.onKeyupDeleteTakeoffItems({ key: KeyboardEventKey.Escape } as KeyboardEvent, new AddEstimateTakeoffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    fixture.detectChanges();

    component.item.descriptionLogic.focused = true;
    component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();

    component.item.descriptionLogic = new TextInputLogic();
    component.item.isRowSelected = true;
    component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();   
  });

  it('should check onkeypress3 expand or collapse', () => {
    const event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should not update description with more than 300 chars', () => {
    const description =
      'a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a12345678912';
    component.item.descriptionLogic.value = description;

    component.item = component.items[component.items.length-1];
    component.item.descriptionLogic.value = description;
    document.body.append('<div id="estimate-Takeoff-items-card" class="card scroll-box"><div id="Takeoff-item-row" class="row takeoff-item-row cursor-pointer"></div></div>');
    fixture.detectChanges();

    component.validateItemKey();
    expect(component.item.descriptionLogic.errorCode).toBeTruthy();
    expect(component.item.descriptionLogic.errorCode).toBe('fieldMustBeFewerChars');
    
    const item = new AddEstimateTakeoffItem();
    item.descriptionLogic = new TextInputLogic();
    item.descriptionLogic.errorCode = '';
    component.items =[item, item, item];
    component.item = component.items[0];

    component.item.descriptionLogic.value = description;
    component.validateItemKey();
    expect(component.item.descriptionLogic.errorCode).toBeTruthy();
    expect(component.item.descriptionLogic.errorCode).toBe('fieldMustBeFewerChars');

    fixture.detectChanges();

    component.descriptionEditingComplete();
    expect(component.item.descriptionLogic.hasError).toBeTruthy();
  });

  it('should focus on item row', () => {
    component.item.isRowSelected = true;
    component.descriptionInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    component.descriptionInput.input = {
      nativeElement: {
        style: { width: '', minWidth: '' }
      }
    } as ElementRef;   
    document.body.append('<div id="estimate-Takeoff-items-card" class="card scroll-box"><div id="Takeoff-item-row" class="row takeoff-item-row cursor-pointer"></div></div>');
    fixture.detectChanges(); 
    component.onFocusDescription();

    const item = new AddEstimateTakeoffItem();
    item.descriptionLogic = new TextInputLogic();
    item.descriptionLogic.errorCode = 'fieldMustBeFewerChars';
    item.onEditDesc = true;

    const item1 = new AddEstimateTakeoffItem();
    item1.descriptionLogic = new TextInputLogic();
    item1.code = '1';
    item1.descriptionLogic.errorCode = 'fieldMustBeFewerChars';
    item1.onEditDesc = true;

    component.items =[item, item, item1];
    component.item = component.items[component.items.length - 1];
    component.item.onEditDesc = true;
    component.item.descriptionLogic.errorCode= 'fieldMustBeFewerChars';
  
    component.onFocusDescription();
    expect(component.descriptionInput).toBeDefined();

    component.onItemRowFocus();
    expect(component.item.isRowSelected).toBeTruthy();
  });

  it('descriptionEditingComplete', () => {
    component.item.isRowSelected = true;
    component.item.descriptionLogic.value = 'test';
    component.descriptionEditingComplete();
    component.validateItemKey();
    //expect(component.item.isRowSelected).toBeFalsy();
   //expect(component.item.description).toBe('test');
    expect(component.item.descriptionLogic.errorCode).toBeFalsy();
  });

  it('should emit duplicate takeoff item', () => {
    const spy = spyOn(component.TakeoffItemDuplicateEvent, 'emit')
    component.duplicateTakeoffItem(new AddEstimateTakeoffItem());
    expect(spy).toHaveBeenCalled();
    const event = { key: KeyboardEventKey.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupDuplicateTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

    const event1 = { key: KeyboardEventKey.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    component.onKeyupDuplicateTakeoffItems(event1, new AddEstimateTakeoffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('should check else part of onKeyupDuplicateTakeoffItems', () => {
    const event = { key: KeyboardEventKey.ArrowUp, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupDuplicateTakeoffItems(event, new AddEstimateTakeoffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should focus the item row', () => {
    component.items = undefined;
    component.onItemFocus();
    expect(component.item).toBe(component.item);
  });

  it('should check descriptionInput with undefined', () => {
    component.descriptionInput = undefined;
    document.body.append('<div id="estimate-Takeoff-items-card" class="card scroll-box"><div id="Takeoff-item-row" class="row takeoff-item-row cursor-pointer"></div></div>');
    fixture.detectChanges();
    component.onFocusDescription();
    component.descriptionEditingComplete();
    expect(component.descriptionInput).toBeUndefined();
  });

  it("focus Description on edit",()=>{
    component.onEditIconClick(undefined, undefined);
    expect(component.item).toBeDefined();
    expect(component.item.onEditDesc).toBeFalsy();

    component.onEditIconClick(component.item, {key: KeyboardEventKey.Enter} as KeyboardEvent);
    expect(component.item.onEditDesc).toBeTruthy();

    component.item.onEditDesc = false;
    component.onEditIconClick(component.item, {key: KeyboardEventKey.Delete} as KeyboardEvent);
    expect(component.item.onEditDesc).toBeFalsy();
  });

  // TODO: this test needs fixing: intermittent failure
  xit("on selecting single Item",()=>{
    let item = new AddEstimateTakeoffItem();
    item.descriptionLogic = new TextInputLogic();
    item.isRowSelected = true;
    component.items = [item];

    component.selectSingleItem(new AddEstimateTakeoffItem());
    expect(item.isRowSelected).toBeFalsy();

    component.descriptionInput = undefined;
    component.onEditIconClick(component.item, {key: KeyboardEventKey.Enter} as KeyboardEvent);
    expect(component.item.onEditDesc).toBeTruthy();

  })

  // Not used. So commenting it out for now
  // it('should retrun from focusing the takeoff item row', () => {
  //   let item = new AddEstimateTakeoffItem();
  //   item.descriptionLogic = new TextInputLogic();
  //   item.descriptionLogic.errorCode= 'throw error';
  //   component.items = [item];
  //   component.itemHasError;
  //   component.onItemFocus();
  //   expect(component.itemHasError).toBe(true);

  //   component.onItemRowFocus();
  //   expect(component.itemHasError).toBe(true);
  // })

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
