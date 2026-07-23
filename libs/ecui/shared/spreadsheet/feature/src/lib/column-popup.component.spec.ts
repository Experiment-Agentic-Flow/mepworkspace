import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ColumnPopupComponent } from './column-popup.component';
import { ColumnInfoOperations } from './column-info-operations';
import { FieldFormat, FieldFormatMode } from '@hcworkspace/ecui/utils-common';
import { AlignText, DataType } from '@hcworkspace/ecui/utils-common-model';
import { HttpClientModule } from '@angular/common/http';
import { UiCommonModule, ViewColumnInfo, ViewInfoKeys, KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from '@hcworkspace/ecui/ui-common';

describe('ColumnPopupComponent', () => {
  let component: ColumnPopupComponent;
  let fixture: ComponentFixture<ColumnPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        UiCommonModule,
        ColumnPopupComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
        ColumnPopupComponent,
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ColumnPopupComponent);
    component = fixture.componentInstance;
    component.id = 'cp';
    component.name.setInitialValue('hello');
    component.columnFormat = new FieldFormat('', DataType.String);
    fixture.detectChanges();
  });

  describe('init', () => {
    it('should create component and initialize EditColumnLabel operation when column is provided', () => {
      const helper = new TestHelper(fixture.debugElement);
      const columns: ViewColumnInfo[] = [new ViewColumnInfo('total', 'Total', DataType.String)];
      component.init(ColumnInfoOperations.EditColumnLabel, columns[0], 0);
      fixture.detectChanges();

      expect(component).toBeTruthy();
      expect(helper.cantHaveIds([`${component.id}-paras`])).toEqual([]);
      expect(component.okDisabled).toBeFalsy();
      expect(component.name.errorCode).toBe('');
      expect(component.operation).toBe(ColumnInfoOperations.EditColumnLabel);
      expect(component.columnIndex).toBe(0);
      expect(component.columnInfo).toBe(columns[0]);
    });
  });

  describe('validateNameKey', () => {
    it('should return true and have no errors when operation is EditColumnLabel and name is valid', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;

      const result = component.validateNameKey();

      expect(result).toBeTruthy();
      expect(component.okDisabled).toBeFalsy();
      expect(component.name.errorCode).toBe('');
    });

    it('should return true and not disable ok when name is a reserved key', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;
      component.name.value = ViewInfoKeys.Takeoff;

      const result = component.validateNameKey();

      expect(result).toBeTruthy();
      expect(component.okDisabled).toBeFalsy();
    });

    it('should return false and set error when name exceeds max length', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;
      component.name.value =
        '0123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789a';

      const result = component.validateNameKey();

      expect(result).toBeFalsy();
      expect(component.name.errorCode).not.toBe('');
    });

    it('should disable ok button when name is undefined', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;
      component.name.value = undefined;

      expect(component.okDisabled).toBeTruthy();
    });
  });

  describe('validateNameBlur', () => {
    it('should return true and clear errors when operation is EditColumnLabel and name is valid', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;

      const result = component.validateNameBlur();

      expect(result).toBeTruthy();
      expect(component.name.errorCode).toBe('');
    });

    it('should return true when name has a non-empty value', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;
      component.name.value = 'hello';

      const result = component.validateNameBlur();

      expect(result).toBeTruthy();
    });

    it('should return false when name is empty', () => {
      component.operation = ColumnInfoOperations.EditColumnLabel;
      component.name.value = '';

      const result = component.validateNameBlur();

      expect(result).toBeFalsy();
    });
  });

  // it('onOk', () => {
  //   const view = ViewInfo.create(ViewInfoType.TrimbleSupplied, 'Takeoff', 'Takeoff');
  //   const views = [view];
  //   component.init(MoreKeys.Duplicate, view, views);
  //   component.name.value = 'My Takeoff';
  //   component.onOk();
  //   fixture.detectChanges();
  //
  //   expect(views.length).toBe(2);
  //
  //   const dup = views[1];
  //   expect(dup.name).toBe(component.name.value);
  //   expect(dup.type).toBe(ViewInfoType.User);
  //   expect(dup.id !== view.id).toBeTruthy();
  //
  //   component.init(ViewInfoOperations.Rename, views[1], views);
  //   component.name.value = 'His Takeoff';
  //   component.onOk();
  //   fixture.detectChanges();
  //
  //   expect(views[1].name).toBe(component.name.value);
  //
  //   component.init(MoreKeys.Delete, views[1], views);
  //   component.onOk();
  //   fixture.detectChanges();
  //
  //   expect(views.length).toBe(1);
  //   expect(views[0].type).toBe(ViewInfoType.TrimbleSupplied);
  // });

  describe('general', () => {
    it('coverage for edit column', () => {
      // COVERAGE_ONLY
      const columns = [
        new ViewColumnInfo('code', 'Code', DataType.String),
        new ViewColumnInfo('quant', 'Quantity', DataType.Number),
        new ViewColumnInfo('taxable', 'Taxable', DataType.Boolean),
        new ViewColumnInfo('date', 'Date', DataType.Date),
      ];

      columns[1].format = 'V12';
      component.columnFormat.fieldFormatMode = FieldFormatMode.NumberVariableDecimal;
      component.init(ColumnInfoOperations.EditColumnFormat, columns[1], 1);
      component.formatChanged('Number.4');
      component.formatDecimalChanged('Decimal.16');
      component.formatDecimalChanged('Decimal');
      ['left' as AlignText, 'right' as AlignText, 'center' as AlignText].forEach((key) =>
        component.formatAlignmentChanged(key)
      );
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
      component.columnInfo.label = 'columnLabel';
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
      const spy = jest.spyOn(component, 'onOk');
      component.onKeyUpInput({ key: KeyboardEventKey.Enter } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();

      component.onKeyUpInput({ key: KeyboardEventKey.Space } as KeyboardEvent);

      const spy1 = jest.spyOn(component, 'onCancel');
      component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(spy1).toHaveBeenCalled();
      component.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
    });

    it('else part for formatAlignmentChanged', () => {
      // COVERAGE_ONLY
      component.operation = undefined;
      component.formatChanged('Number.4');
      component.formatDateTimeChanged('a');
      component.formatDecimalChanged('Decimal.16');
      ['left' as AlignText, 'right' as AlignText, 'center' as AlignText].forEach((key) =>
        component.formatAlignmentChanged(key)
      );
    });
  });
});
