import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffItemsComponent } from './takeoff-items.component';
import { Key } from 'wijmo/wijmo';
import { EstimateTakeOffItem } from '../add-estimate-item';
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { StoreModule } from '@ngrx/store';
import { TextInputLogic } from 'libs/twine-libraries/src/lib/common/textinput/TextInputLogic';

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
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffItemsComponent);
    component = fixture.componentInstance;
    component.item = new EstimateTakeOffItem();
    component.item.descriptionLogic = new TextInputLogic();
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should check onkeypress expand or collapse', () => {
    let event = { keyCode: Key.Space, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new EstimateTakeOffItem);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
    event = { keyCode: Key.Enter, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new EstimateTakeOffItem);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('should check onkeypress1 expand or collapse', () => {
    let event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupRemoveTakeoffItems(event, new EstimateTakeOffItem);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });


  it('should check onkeypress2 expand or collapse', () => {
    let event = { keyCode: Key.Delete, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupDeleteTakeoffItems(event, new EstimateTakeOffItem);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();

  });

  it('should check onkeypress3 expand or collapse', () => {
    let event = { keyCode: Key.Up, preventDefault: () => { }, stopPropagation: () => { } } as KeyboardEvent;
    spyOn(event, 'preventDefault');
    spyOn(event, 'stopPropagation');
    component.onKeyupDeleteTakeoffItems(event, new EstimateTakeOffItem);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });

  it("should not update description with more than 300 chars", () => {
    const description = "a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a1234567891234567a12345678912"
    component.item.descriptionLogic.value = description;
    component.validateItemKey();
    expect(component.item.descriptionLogic.errorCode).toBeTruthy();
    expect(component.item.descriptionLogic.errorCode).toBe('fieldMustBeFewerChars');
  });

  it("should focus on item row", () => {
    component.item.isRowSelected = true;
    component.onItemRowFocus();
    expect(component.item.isRowSelected).toBeTruthy();
  });
});
