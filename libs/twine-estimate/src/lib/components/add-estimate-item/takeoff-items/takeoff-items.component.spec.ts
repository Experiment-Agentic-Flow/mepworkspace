import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffItemsComponent } from './takeoff-items.component';
import { Key } from '@grapecity/wijmo';
import { AddEstimateTakeOffItem } from '../../../models/estimate-model';
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule, TextInputLogic, TextInputComponent } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { StoreModule } from '@ngrx/store';
import { ChangeDetectorRef } from '@angular/core';

describe('TakeoffItemsComponent', () => {
  let component: TakeoffItemsComponent;
  let fixture: ComponentFixture<TakeoffItemsComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        TwineCommonModule,
        TranslocoTestingModule,
        TranslocoLocaleModule.init(),
        StoreModule.forRoot({})
      ],
      declarations: [TakeoffItemsComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemsComponent);
    component = fixture.componentInstance;
    component.item = new AddEstimateTakeOffItem();
    component.item.descriptionLogic = new TextInputLogic();
    let item = new AddEstimateTakeOffItem();
    item.descriptionLogic = new TextInputLogic();
    item.descriptionLogic.errorCode = '';
    component.items = [item];
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check onkeypress expand or collapse', () => {
    let event = { keyCode: Key.Space, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeOffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { keyCode: Key.Enter, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeOffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('should check onkeypress1 expand or collapse', () => {
    let event = { keyCode: Key.Delete, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new AddEstimateTakeOffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should check onkeypress2 expand or collapse', () => {
    let event = { keyCode: Key.Delete, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.item.isRowSelected = false;
    component.onKeyupDeleteTakeoffItems({ keyCode: Key.Escape } as KeyboardEvent, new AddEstimateTakeOffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
    fixture.detectChanges();

    component.item.isRowSelected = true;
    component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeOffItem());
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('should check onkeypress3 expand or collapse', () => {
    let event = { keyCode: Key.Up, preventDefault: () => {}, stopPropagation: () => {} } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupDeleteTakeoffItems(event, new AddEstimateTakeOffItem());
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it('should not update description with more than 300 chars', () => {
    const description =
      'a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a12345678912';
    component.item.descriptionLogic.value = description;
    component.validateItemKey();
    expect(component.item.descriptionLogic.errorCode).toBeTruthy();
    expect(component.item.descriptionLogic.errorCode).toBe('fieldMustBeFewerChars');
    fixture.detectChanges();

    component.saveChanges();
    expect(component.item.descriptionLogic.hasError).toBeTruthy();
  });

  it('should focus on item row', () => {
    component.item.isRowSelected = true;
    component.descriptionInput = new TextInputComponent({ detectChanges: () => {} } as ChangeDetectorRef);
    component.descriptionInput.input = {
      nativeElement: {
        focus: () => {}
      }
    };
    component.onItemRowFocus();
    expect(component.item.isRowSelected).toBeTruthy();
  });

  it('saveChanges', () => {
    component.item.isRowSelected = true;
    component.item.descriptionLogic.value = 'test';
    component.saveChanges();
    component.validateItemKey();
    //expect(component.item.isRowSelected).toBeFalsy();
    expect(component.item.description).toBe('test');
    expect(component.item.descriptionLogic.errorCode).toBeFalsy();
  });
  // Not used. So commenting it out for now
  // it('should retrun from focusing the takeoff item row', () => {
  //   let item = new AddEstimateTakeOffItem();
  //   item.descriptionLogic = new TextInputLogic();
  //   item.descriptionLogic.errorCode= 'throw error';
  //   component.items = [item];
  //   component.itemHasError;
  //   component.onItemFocus();
  //   expect(component.itemHasError).toBe(true);

  //   component.onItemRowFocus();
  //   expect(component.itemHasError).toBe(true);
  // })
});
