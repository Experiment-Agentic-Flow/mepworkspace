import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoModule, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

import { ViewPopupComponent } from './view-popup.component';
import { TwineCommonModule, MoreKeys } from '@hcworkspace/twine-libraries';
import { ViewInfo, ViewInfoKeys, ViewInfoType } from '../estimate/spreadsheet/view/ViewInfo';
import  { TestHelper } from '../../../../../twine-libraries/src/test/TestHelper';
import { EstimateView } from '../../models/estimate-model';

describe(ViewPopupComponent.name, () => {
  let component: ViewPopupComponent;
  let fixture: ComponentFixture<ViewPopupComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule, TwineCommonModule, TranslocoModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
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
    let view = new ViewInfo();
    view.name = ViewInfoKeys.Takeoff;

    component.init(ViewInfoKeys.Rename, view);
    fixture.detectChanges();

    helper.cantHaveIds([`${component.id}-paras`]);
    helper.mustHaveIds([`${component.id}-input`, `${component.id}-combo`]);
    expect(component.okDisabled).toBeTruthy();
    expect(component.name.errorCode).toBe('');

    component.name.value = "My Takeoff";
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();

    component.init(MoreKeys.Duplicate, view);
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();

    component.init(MoreKeys.Delete, view);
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

    // TODO: Unique name within User or TWINE as well?
    component.views = [new EstimateView(ViewInfoType.User, 'View1', '1')];
    component.name.value = 'View1';
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.name.errorCode).toBe('viewAlreadyExists');
  });
});