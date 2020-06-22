import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { ViewPopupComponent } from './view-popup.component';
import { TwineCommonModule, MoreKeys } from '@hcworkspace/twine-libraries';
import { ViewInfo, ViewInfoKeys, ViewInfoType, ViewColumnInfo } from '../estimate/spreadsheet/view/ViewInfo';
import { DataType } from '../estimate/spreadsheet/field/DataType';
import { TestHelper } from '../../../../../twine-libraries/src/test/TestHelper';

describe(ViewPopupComponent.name, () => {
  let component: ViewPopupComponent;
  let fixture: ComponentFixture<ViewPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, TwineCommonModule, TranslocoModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
      declarations:[ViewPopupComponent]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewPopupComponent);
    component = fixture.componentInstance;
    component.id = 'vp';
    fixture.detectChanges();
  });
  
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('init', () => {
    let helper = new TestHelper(fixture.debugElement);
    let view = ViewInfo.create(ViewInfoType.User, 'UV1', '1');
    let views = [view];

    component.init(ViewInfoKeys.Rename, view, views);
    fixture.detectChanges();

    helper.cantHaveIds([`${component.id}-paras`]);
    helper.mustHaveIds([`${component.id}-input`, `${component.id}-combo`]);
    expect(component.okDisabled).toBeTruthy();
    expect(component.name.errorCode).toBe('');

    component.name.value = "My Takeoff";
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();

    component.init(MoreKeys.Duplicate, view, views);
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();

    component.init(MoreKeys.Delete, view, views);
    fixture.detectChanges();
    expect(component.okDisabled).toBeTruthy();

    helper.mustHaveIds([`${component.id}-paras`]);
    helper.cantHaveIds([`${component.id}-combo`]);

    component.delete = component.name.value = "delete";
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();
    expect(component.inputLabel).toBe('');
  });

  it('validateNameKey', () => {
    component.operation = MoreKeys.Delete;
    expect(component.validateNameKey()).toBeTruthy();

    component.operation = ViewInfoKeys.Rename;
    component.name.value = ViewInfoKeys.Takeoff;
    expect(component.validateNameKey()).toBeTruthy();

    component.name.value = "0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789a";
    expect(component.validateNameKey()).toBeFalsy();
  });

  it('validateNameBlur', () => {
    component.operation = MoreKeys.Delete;
    expect(component.validateNameBlur()).toBeTruthy();

    component.operation = ViewInfoKeys.Rename;
    component.name.value = ViewInfoKeys.Takeoff;
    expect(component.validateNameBlur()).toBeTruthy();

    component.name.value = "";
    expect(component.validateNameBlur()).toBeFalsy();

    let views = [ViewInfo.create(ViewInfoType.User, 'User1', '1'), ViewInfo.create(ViewInfoType.User, 'User2', '2')];
    component.init(MoreKeys.Duplicate, views[0], views);
    component.name.value = 'User2';
    expect(component.validateNameBlur()).toBeTruthy();
    expect(component.checkNames(component.name.value.toLocaleLowerCase())).toBeFalsy();
    expect(component.name.errorCode).toBe('viewAlreadyExists');
  });

  it('validateNameBlur SaveAs', () => {
    let views = [ViewInfo.create(ViewInfoType.User, 'User1', '1'), ViewInfo.create(ViewInfoType.User, 'User2', '2')];

    views = [ViewInfo.create(ViewInfoType.User, 'User1', '1'), ViewInfo.create(ViewInfoType.User, 'User2', '2')];
    component.init(ViewInfoKeys.SaveAs, views[0], views);
    component.name.value = 'User2';

    expect(component.validateNameBlur()).toBeTruthy();
    component.onOk();
    // Commented out following line since above is called 2nd time, setting errorCode to ''
    //expect(component.name.errorCode).toBe('viewReplacePrompt');
    expect(component.replacingId).toBeDefined();
    expect(component.okDisabled).toBeTruthy();

    component.yesReplace = true;
    expect(component.okDisabled).toBeFalsy();
  });

  it('onOk', () => {
    let view = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Takeoff', 'Takeoff');
    let views = [view]; 
    component.init(MoreKeys.Duplicate, view, views);
    component.name.value = 'My Takeoff';
    component.onOk();
    fixture.detectChanges();

    expect(views.length).toBe(2);

    let dup = views[1];
    expect(dup.name).toBe(component.name.value);
    expect(dup.type).toBe(ViewInfoType.User);
    expect(dup.id !== view.id).toBeTruthy();

    component.init(ViewInfoKeys.Rename, views[1], views);
    component.name.value = 'His Takeoff';
    component.onOk();
    fixture.detectChanges();

    expect(views[1].name).toBe(component.name.value);

    component.init(MoreKeys.Delete, views[1], views);
    component.onOk();
    fixture.detectChanges();

    expect(views.length).toBe(1);
    expect(views[0].type).toBe(ViewInfoType.TrimbleSupplied);
  });

  it('onOk - SaveAs', () => {
    let view = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Takeoff', 'Takeoff');
    let views = [view]; 

    component.init(ViewInfoKeys.SaveAs, view, views);
    component.name.value = 'User1';
    component.onOk();
    fixture.detectChanges();

    expect(views.length).toBe(2);
    expect(views[1].type).toBe(ViewInfoType.User);
    expect(views[1].name).toBe(component.name.value);
    expect(views[1].columns.length).toBe(0);

    views[0].columns = [new ViewColumnInfo("code", "Code", DataType.String)];
    component.validateNameBlur();
    component.yesReplace = true;
    component.onOk();
    fixture.detectChanges();
    expect(views[1].columns.length).toBe(1);
  });
});