import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ViewPopupComponent } from './view-popup.component';
import { FieldUtils } from "@hcworkspace/ecui/utils-common";
import { DataType } from '@hcworkspace/ecui/utils-common-model';
import { EventEmitter, provideZoneChangeDetection } from '@angular/core';
import { of } from 'rxjs';
import { StateService } from "../../application-services/state.service";
import { HttpClientModule } from '@angular/common/http';
import { UiCommonModule } from '../../ui-common.module';
import { MoreKeys } from '../more-menu/more-menu.component';
import { KeyboardEventKey } from '../common/keyboard';
import { ViewInfo, ViewInfoKeys, ViewInfoOperations, ViewInfoType } from '../../view/view-info';
import { ViewColumnInfo } from '../../view/view-column-info';
import { TestHelper } from '../../test-helper';

describe(ViewPopupComponent.name, () => {
  let component: ViewPopupComponent;
  let fixture: ComponentFixture<ViewPopupComponent>;

  beforeEach(async() => {
    const stateServiceStub = <any>{
      get userSettings$() {
        return of({ value: { views: { pinnedViews: [], userViews: [], defaultViewId: "" }}});
      },
      saveUserSettings: () => {}
    };

    await TestBed.configureTestingModule({
      imports: [ViewPopupComponent, FormsModule, RouterTestingModule, UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        HttpClientModule
      ],
      declarations:[],
      providers: [
        { provide: StateService, useFactory: () => stateServiceStub },
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ViewPopupComponent);
    component = fixture.componentInstance;
    component.id = 'vp';

    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create and init', () => {
      expect(component).toBeTruthy();

      const helper = new TestHelper(fixture.debugElement);
      const view = ViewInfo.create(ViewInfoType.User, 'UV1', '1');
      const views = [view];

      component.init(ViewInfoOperations.Rename, view, views);
      fixture.detectChanges();

      expect(helper.cantHaveIds([`${component.id}-paras`])).toEqual([]);
      expect(helper.mustHaveIds([`${component.id}-input`, `${component.id}-combo`])).toEqual([]);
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

      expect(helper.mustHaveIds([`${component.id}-paras`])).toEqual([]);
      expect(helper.cantHaveIds([`${component.id}-combo`])).toEqual([]);

      component.deleteText = component.name.value = "delete";
      fixture.detectChanges();
      expect(component.okDisabled).toBeFalsy();
      expect(component.inputLabel).toBe('');
    });
  });

  describe('validateNameKey', () => {
    it('should validate key behaviour', () => {
      component.operation = MoreKeys.Delete;
      expect(component.validateNameKey()).toBeTruthy();

      component.operation = ViewInfoOperations.Rename;
      component.name.value = ViewInfoKeys.Takeoff;
      expect(component.validateNameKey()).toBeTruthy();

      component.name.value = "0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789a";
      expect(component.validateNameKey()).toBeFalsy();
    });
  });

  describe('validateNameBlur', () => {
    it('should validate blur behaviour', () => {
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
  });

  describe('onOk', () => {
    it('should handle SaveAs specific blur/save flow', () => {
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

    it('should duplicate, rename and delete as expected', () => {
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

    it('should handle SaveAs flow', () => {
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
  });

  describe('general', () => {
    it('should toggle replace and handle key events and cancel', () => {
      component.yesReplace = false;
      component.toggleReplace();
      expect(component.name.hasError).toBe(true);

      component.yesReplace = true;
      component.toggleReplace();
      expect(component.name.errorCode).toBe('');

      component.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      component.onKeyUpInput({ key: KeyboardEventKey.Space } as KeyboardEvent);

      component.close = new EventEmitter();
      jest.spyOn(component.close, 'emit')
      component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(component.close.emit).toHaveBeenCalledWith(undefined);
    });
  });

  describe('viewTypeChanged', () => {
    it('should update name args appropriately for different types', () => {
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
    });
  });

});
