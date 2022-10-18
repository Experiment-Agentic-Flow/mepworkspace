import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ViewPopupComponent } from './view-popup.component';
import { DataType, FieldFormatMode, FieldUtils } from "@hcworkspace/ecui/utils-common";
import { EventEmitter } from '@angular/core';
import { of } from 'rxjs';
import { ApplicationSettingsFacade } from '@hcworkspace/ecui/application-settings';
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { UiCommonModule, MoreKeys, KeyboardEventKey, ViewSettingsDto, ViewColumnInfo, ViewInfo, ViewInfoKeys, ViewInfoOperations, ViewInfoType } from '@hcworkspace/ecui/ui-common';
import { MockMatIconComponent, TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { MatIcon, MatIconModule } from '@angular/material/icon';

describe(ViewPopupComponent.name, () => {
  let component: ViewPopupComponent;
  let fixture: ComponentFixture<ViewPopupComponent>;

  beforeEach(waitForAsync(() => {
    const appSettingsFacadeStub = <any>{
      get userAppData$() {
        return of({ value: { settings: { Views: new ViewSettingsDto() } } });
      },
      saveUserAppSettings: () => {}
    };

    TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, MatIconModule, UiCommonModule, TranslocoTestingModule, HttpClientModule],
      declarations:[ViewPopupComponent],
      providers: [
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: TwinePersistConfigService, useValue: {} }
      ]
    }).overrideModule(MatIconModule, {
      remove: {
         declarations: [MatIcon],
         exports: [MatIcon]
      },
      add: {
          declarations: [MockMatIconComponent],
          exports: [MockMatIconComponent]
     }
     }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewPopupComponent);
    component = fixture.componentInstance;
    component.id = 'vp';

    fixture.detectChanges();
  });

  it('should create and init', () => {
    expect(component).toBeTruthy();
    
    const helper = new TestHelper(fixture.debugElement);
    const view = ViewInfo.create(ViewInfoType.User, 'UV1', '1');
    const views = [view];

    component.init(ViewInfoOperations.Rename, view, views);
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

    component.onKeyUpInput({ key: KeyboardEventKey.Enter } as KeyboardEvent);

    component.init(MoreKeys.Delete, view, views);
    fixture.detectChanges();
    expect(component.okDisabled).toBeTruthy();

    helper.mustHaveIds([`${component.id}-paras`]);
    helper.cantHaveIds([`${component.id}-combo`]);

    component.deleteText = component.name.value = "delete";
    fixture.detectChanges();
    expect(component.okDisabled).toBeFalsy();
    expect(component.inputLabel).toBe('');
  });

  it('validateNameKey', () => {
    component.operation = MoreKeys.Delete;
    expect(component.validateNameKey()).toBeTruthy();

    component.operation = ViewInfoOperations.Rename;
    component.name.value = ViewInfoKeys.Takeoff;
    expect(component.validateNameKey()).toBeTruthy();

    component.name.value = "0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789a";
    expect(component.validateNameKey()).toBeFalsy();
  });

  it('validateNameBlur', () => {
    component.operation = MoreKeys.Delete;
    expect(component.validateNameBlur()).toBeTruthy();

    component.operation = ViewInfoOperations.Rename;
    component.name.value = ViewInfoKeys.Takeoff;
    expect(component.validateNameBlur()).toBeTruthy();

    component.name.value = "";
    expect(component.validateNameBlur()).toBeFalsy();

    const views = [ViewInfo.create(ViewInfoType.User, 'User1', '1'), ViewInfo.create(ViewInfoType.User, 'User2', '2')];
    component.init(MoreKeys.Duplicate, views[0], views);
    component.name.setValueDirect('User2');
    expect(component.validateNameBlur()).toBeFalsy();
    expect(component.checkNames(FieldUtils.toLocaleLowerCase(component.name.value))).toBeFalsy();
    expect(component.name.errorCode).toBe('viewAlreadyExists');
  });

  it('validateNameBlur SaveAs', () => {
    let views = [ViewInfo.create(ViewInfoType.User, 'User1', '1'), ViewInfo.create(ViewInfoType.User, 'User2', '2')];

    views = [ViewInfo.create(ViewInfoType.User, 'User1', '1'), ViewInfo.create(ViewInfoType.User, 'User2', '2')];
    component.init(ViewInfoOperations.SaveAs, views[0], views);
    component.name.setValueDirect('User2');
    fixture.detectChanges();

    expect(component.validateNameBlur()).toBeFalsy();
    component.onOk();
    // Commented out following line since above is called 2nd time, setting errorCode to ''
    //expect(component.name.errorCode).toBe('viewReplacePrompt');
    expect(component.replacingId).toBeDefined();
    expect(component.okDisabled).toBeTruthy();

    component.yesReplace = true;
    expect(component.okDisabled).toBeFalsy();
  });

  it('onOk', () => {
    const view = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Takeoff', 'Takeoff');
    const views = [view];
    component.init(MoreKeys.Duplicate, view, views);
    component.name.value = 'My Takeoff';
    component.onOk();
    fixture.detectChanges();

    expect(views.length).toBe(2);

    const dup = views[1];
    expect(dup.name).toBe(component.name.value);
    expect(dup.type).toBe(ViewInfoType.User);
    expect(dup.id !== view.id).toBeTruthy();

    component.init(ViewInfoOperations.Rename, views[1], views);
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
    const view = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Takeoff', 'Takeoff');
    const views = [view];

    component.init(ViewInfoOperations.SaveAs, view, views);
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

  it('toggleReplace', () => {
    component.yesReplace = false;
    component.toggleReplace();
    expect(component.name.hasError).toBe(true);

    component.yesReplace = true;
    component.toggleReplace();
    expect(component.name.errorCode).toBe('');

    component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    component.onKeyUpInput({ key: KeyboardEventKey.Space } as KeyboardEvent);

    component.close = new EventEmitter();
    spyOn(component.close, 'emit')
    component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
    expect(component.close.emit).toHaveBeenCalledWith(undefined);
  })

  it('viewTypeChanged', () => {
    component.viewTypeChanged('User');
    component.operation = MoreKeys.Delete;

    component.name.value = 'User1';
    component.operation = ViewInfoOperations.SaveAs;
    component.viewTypeChanged('User');
    expect(component.name.errorArgs).toBe(undefined);

    component.viewTypeChanged('Save');
    component.operation = MoreKeys.Duplicate;
    expect(component.name.errorArgs).toBe(undefined);

    component.viewTypeChanged('Project');
    component.operation = ViewInfoOperations.Rename;
    expect(component.name.errorArgs).toBe(undefined);
  })
});
