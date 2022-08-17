import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ColumnPopupComponent } from './column-popup.component';
import { DataType, FieldFormat, FieldFormatMode } from "@hcworkspace/ecui/utils-common";
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { UiCommonModule, ViewColumnInfo, ViewInfoKeys, ColumnInfoOperations, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { MockMatIconComponent, TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { MatIcon, MatIconModule } from '@angular/material/icon';

describe(ColumnPopupComponent.name, () => {
  let component: ColumnPopupComponent;
  let fixture: ComponentFixture<ColumnPopupComponent>;

  beforeEach(waitForAsync(() => {
    // const appSettingsFacadeStub = <any>{
    //   get userAppData$() {
    //     return of({ value: { settings: { Views: new ViewSettingsDto() } } });
    //   },
    //   saveUserAppSettings: () => {}
    // };

    TestBed.configureTestingModule({
      imports: [FormsModule, MatIconModule, RouterTestingModule, UiCommonModule, TranslocoTestingModule, HttpClientModule],
      declarations:[ColumnPopupComponent],
      providers: [
       // { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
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
    fixture = TestBed.createComponent(ColumnPopupComponent);
    component = fixture.componentInstance;
    component.id = 'cp';
    component.name.setInitialValue("hello");
    component.columnFormat = new FieldFormat("", DataType.String);
    fixture.detectChanges();
  });

  it('should create and init', () => {
    expect(component).toBeTruthy();
    
    const helper = new TestHelper(fixture.debugElement);
    //const view = ViewInfo.create(ViewInfoType.User, 'UV1', '1');
    const columns: ViewColumnInfo[]  = [ new ViewColumnInfo("total", "Total", DataType.String)];
    component.init(ColumnInfoOperations.EditColumnLabel, columns[0], 0);
    fixture.detectChanges();

    helper.cantHaveIds([`${component.id}-paras`]);
    expect(component.okDisabled).toBeFalsy();
    expect(component.name.errorCode).toBe('');
  });

  it('validateNameKey', () => {
    component.operation = ColumnInfoOperations.EditColumnLabel;
    expect(component.validateNameKey()).toBeTruthy();

    component.operation = ColumnInfoOperations.EditColumnLabel;
    component.name.value = ViewInfoKeys.Takeoff;
    expect(component.validateNameKey()).toBeTruthy();
    expect(component.okDisabled).toBeFalsy();

    component.name.value = "0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789a";
    expect(component.validateNameKey()).toBeFalsy();

    component.name.value= undefined;
    expect(component.okDisabled).toBeTruthy();
  });

  it('validateNameBlur', () => {
    component.operation = ColumnInfoOperations.EditColumnLabel;
    expect(component.validateNameBlur()).toBeTruthy();

    component.operation = ColumnInfoOperations.EditColumnLabel;
    component.name.value = "hello";
    expect(component.validateNameBlur()).toBeTruthy();

    component.name.value = "";
    expect(component.validateNameBlur()).toBeFalsy();
  });


  // it('onOk', () => {
  //   const view = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Takeoff', 'Takeoff');
  //   const views = [view];
  //   component.init(MoreKeys.Duplicate, view, views);
  //   component.name.value = 'My Takeoff';
  //   component.onOk();
  //   fixture.detectChanges();

  //   expect(views.length).toBe(2);

  //   const dup = views[1];
  //   expect(dup.name).toBe(component.name.value);
  //   expect(dup.type).toBe(ViewInfoType.User);
  //   expect(dup.id !== view.id).toBeTruthy();

  //   component.init(ViewInfoOperations.Rename, views[1], views);
  //   component.name.value = 'His Takeoff';
  //   component.onOk();
  //   fixture.detectChanges();

  //   expect(views[1].name).toBe(component.name.value);

  //   component.init(MoreKeys.Delete, views[1], views);
  //   component.onOk();
  //   fixture.detectChanges();

  //   expect(views.length).toBe(1);
  //   expect(views[0].type).toBe(ViewInfoType.TrimbleSupplied);
  // });

  it('coverage for edit column', () => {
    const columns = [
      new ViewColumnInfo("code", "Code", DataType.String),
      new ViewColumnInfo("quant", "Quantity", DataType.Number),
      new ViewColumnInfo("taxable", "Taxable", DataType.Boolean),
      new ViewColumnInfo("date", "Date", DataType.Date)
    ];
    
    columns[1].format = 'V12';
    component.columnFormat.fieldFormatMode = FieldFormatMode.NumberVariableDecimal;
    component.init(ColumnInfoOperations.EditColumnFormat, columns[1], 1);
    component.formatChanged('Number.4');
    component.formatDecimalChanged('Decimal.16');
    component.formatDecimalChanged('Decimal');
    ['left', 'right', 'center'].forEach(key => component.formatAlignmentChanged(key));
    component.onOk();
    component.formatChanged('Number.9');
    component.init(ColumnInfoOperations.EditColumnFormat, columns[2], 2);
    component.formatChanged('Boolean.Y');
    component.onOk();

    component.init(ColumnInfoOperations.EditColumnLabel, columns[0], 0);
    component.name.value = 'New Code';
    component.onOk();

    component.init(ColumnInfoOperations.EditColumnLabel, columns[0], 0);
    component.name.value = 'columnLabel';
    component.columnInfo.label = 'columnLabel'
    component.onOk();

    component.columnInfoAlign = 'right';
    component.columnInfo.align = 'left';
    component.init(ColumnInfoOperations.EditColumnFormat, columns[2], 2);
    component.onOk();
    expect(component.columnInfo.align).toBe('right');

    component.columnInfoAlign = 'left';
    component.columnInfo.align = 'left';
    component.init(ColumnInfoOperations.EditColumnFormat, columns[2], 2);
    component.onOk();
    expect(component.columnInfo.align).toBe('left');

    component.columnInfoAlign = undefined;
    component.init(ColumnInfoOperations.EditColumnFormat, columns[2], 2);
    component.onOk();

    component.init(ColumnInfoOperations.EditColumnFormat, columns[3], 3);
    component.formatDateTimeChanged('Date.D1');
    component.onCancel();

    component.formatDateTimeChanged('Date.DI');
    component.formatDateTimeChanged('Time.T1');
    component.formatDateTimeChanged('Time.TI');
    const spy = spyOn(component,'onOk')
    component.onKeyUpInput({ key: KeyboardEventKey.Enter } as KeyboardEvent);
    expect(spy).toHaveBeenCalled()

    component.onKeyUpInput({ key: KeyboardEventKey.Space } as KeyboardEvent);

    const spy1 = spyOn(component,'onCancel')
    component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
    expect(spy1).toHaveBeenCalled()
    component.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
  })
  it('else part for formatAlignmentChanged', () => {
    component.operation =undefined;
    component.formatChanged('Number.4');
    component.formatDateTimeChanged("a");
    component.formatDecimalChanged('Decimal.16');
    ['left', 'right', 'center'].forEach(key => component.formatAlignmentChanged(key));})
});
