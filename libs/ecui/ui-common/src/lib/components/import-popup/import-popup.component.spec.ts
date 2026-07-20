import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ImportOptions } from './import-options';
import { ImportPopupComponent } from './import-popup.component';
import { HttpClientModule } from '@angular/common/http';
import { KeyboardEventKey } from '../common/keyboard';
import { UiCommonModule } from '../../ui-common.module';

describe(ImportPopupComponent.name, () => {
  let component: ImportPopupComponent;
  let fixture: ComponentFixture<ImportPopupComponent>;

  beforeEach(async () => {
    TestBed.overrideComponent(ImportPopupComponent, {
      add: { schemas: [NO_ERRORS_SCHEMA] },
    });

    await TestBed.configureTestingModule({
      imports: [
        FormsModule,
        RouterTestingModule,
        UiCommonModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        HttpClientModule,
        ImportPopupComponent,
      ],
      providers: [provideZoneChangeDetection()],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(ImportPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('onOk', () => {
    it('should emit importOptions and hide warning when all mandatory fields are mapped', () => {
      const closeSpy = jest.spyOn(component.close, 'emit');
      const id = component.id + '-okButton';
      const button = fixture.nativeElement.querySelector('#' + id);

      //ok button is disabled unless there is at least one mapped field and the filename is not blank
      const ops = new ImportOptions();
      ops.textData = 'Code\tDescrip\tUnit\r\n0010\tTest item\tsqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();
      button.click();
      expect(component.showWarningMessage).toBe(false);
      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(closeSpy).toHaveBeenCalledWith(ops);
    });
  });

  describe('onCancel', () => {
    it('should emit undefined and not emit importOptions when cancel button is clicked', () => {
      const closeSpy = jest.spyOn(component.close, 'emit');
      const id = component.id + '-cancelButton';
      const button = fixture.nativeElement.querySelector('#' + id);
      button.click();
      expect(closeSpy).toHaveBeenCalledTimes(1);
      expect(closeSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe('clickHasColumnHeadings', () => {
    it('should set hasColumnHeadings to true when checkbox is clicked when it was initially false', () => {
      const id = component.id + '-has-column-headings';
      const checkbox = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      expect(component.importOptions.hasColumnHeadings).toBe(false);
      expect(checkbox.checked).toBe(false);
      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(true);
      expect(component.importOptions.hasColumnHeadings).toBe(true);
    });
  });

  describe('setImportColumns', () => {
    it('should handle tab-separated data', () => {
      const ops = new ImportOptions();
      ops.textData = 'Code\tDescrip\tUnit\r\n0010\tTest item\tsqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: '', fieldDisplayName: '' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();

      const id = component.id + '-has-column-headings';
      const checkbox = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(true);
      expect(component.importOptions.hasColumnHeadings).toBe(true);
      expect(component.importOptions.columnHeadings).toEqual(['Code', 'Descrip', 'Unit']);

      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(false);
      expect(component.importOptions.hasColumnHeadings).toBe(false);
      expect(component.importOptions.columnHeadings).toEqual(['', '', '']);

      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(true);
      expect(component.importOptions.hasColumnHeadings).toBe(true);
      expect(component.importOptions.columnHeadings).toEqual(['Code', 'Descrip', 'Unit']);
    });

    it('should handle comma-separated data', () => {
      const ops = new ImportOptions();
      ops.textData = 'Code,Descrip,Unit\r\n0010,Test item,sqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: '', fieldDisplayName: '' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();

      const id = component.id + '-has-column-headings';
      const checkbox = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(true);
      expect(component.importOptions.hasColumnHeadings).toBe(true);
      expect(component.importOptions.columnHeadings).toEqual(['Code', 'Descrip', 'Unit']);

      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(false);
      expect(component.importOptions.hasColumnHeadings).toBe(false);
      expect(component.importOptions.columnHeadings).toEqual(['', '', '']);

      checkbox.click();
      fixture.detectChanges();
      expect(checkbox.checked).toBe(true);
      expect(component.importOptions.hasColumnHeadings).toBe(true);
      expect(component.importOptions.columnHeadings).toEqual(['Code', 'Descrip', 'Unit']);
    });
  });

  describe('onKeyDown', () => {
    it('should show warning with missing mandatory field names and not emit close when Enter is pressed with unmapped mandatory fields', () => {
      const closeSpy = jest.spyOn(component.close, 'emit');
      const ops = new ImportOptions(['code']);
      ops.textData = 'Code\tDescrip\tUnit\r\n0010\tTest item\tsqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: '', fieldDisplayName: '' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();

      const id = component.id;
      const dialog = fixture.nativeElement.querySelector('#' + id) as HTMLElement;
      const event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Enter });
      dialog.dispatchEvent(event);
      expect(component.getMissingMandatoryFields().length).toBe(1);
      expect(component.showWarningMessage).toBe(true);
      expect(component.warningMessageArgs.fieldNames).toBe('Code');
      expect(closeSpy).not.toHaveBeenCalled();
    });

    it('Escape key should cancel (no assertions)', () => {
      // COVERAGE_ONLY
      const ops = new ImportOptions();
      ops.textData = 'Code\tDescrip\tUnit\r\n0010\tTest item\tsqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: '', fieldDisplayName: '' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();

      const id = component.id;
      const dialog = fixture.nativeElement.querySelector('#' + id) as HTMLElement;
      const event = new KeyboardEvent('keydown', { key: KeyboardEventKey.Escape });
      dialog.dispatchEvent(event);
    });

    it('key "1" focuses list 1 (no assertions)', () => {
      // COVERAGE_ONLY
      const ops = new ImportOptions();
      ops.textData = 'Code\tDescrip\tUnit\r\n0010\tTest item\tsqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: '', fieldDisplayName: '' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();

      const id = component.id;
      const dialog = fixture.nativeElement.querySelector('#' + id) as HTMLElement;
      dialog.focus();

      const event = new KeyboardEvent('keydown', { key: '1' });
      fixture.detectChanges();
      dialog.dispatchEvent(event);
    });

    it('key "2" focuses list 2 (no assertions)', () => {
      // COVERAGE_ONLY
      const ops = new ImportOptions();
      ops.textData = 'Code\tDescrip\tUnit\r\n0010\tTest item\tsqft';
      ops.availableItems = [
        { fieldName: 'code', fieldDisplayName: 'Code' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
        { fieldName: 'unit', fieldDisplayName: 'Unit' },
      ];
      ops.mappedItems = [
        { fieldName: '', fieldDisplayName: '' },
        { fieldName: 'description', fieldDisplayName: 'Description' },
      ];
      ops.filename = 'somefile.txt';
      component.importOptions = ops;
      fixture.detectChanges();

      const id = component.id;
      const dialog = fixture.nativeElement.querySelector('#' + id) as HTMLElement;
      dialog.focus();

      const event = new KeyboardEvent('keydown', { key: '2' });
      fixture.detectChanges();
      dialog.dispatchEvent(event);
    });
  });

  describe('onChangeFilename', () => {
    it('should react to file input change (no assertions)', () => {
      // COVERAGE_ONLY
      const id = component.id + '-import-filename';
      const fileInput = fixture.nativeElement.querySelector('#' + id) as HTMLInputElement;
      const event = new Event('change');
      fileInput.dispatchEvent(event);
      fixture.detectChanges();
    });
  });

  describe('onValidateMappedItems', () => {
    it('should not show warning when validating mapped items', () => {
      // COVERAGE_ONLY
      component.onValidateMappedItems([]);
      expect(component.showWarningMessage).toBeFalsy();
    });
  });
});
