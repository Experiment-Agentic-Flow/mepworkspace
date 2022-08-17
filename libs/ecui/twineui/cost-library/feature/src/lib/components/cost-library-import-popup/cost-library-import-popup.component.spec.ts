import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CostLibraryImportOptions, CostLibraryImportPopupComponent } from './cost-library-import-popup.component';
import { DataType, FieldFormat, FieldFormatMode } from "@hcworkspace/ecui/utils-common";
import { HttpClientModule } from '@angular/common/http';
import { TwinePersistConfigService } from '@hcworkspace/ecui/twine-persist';
import { UiCommonModule, ViewColumnInfo, ViewInfoKeys, ColumnInfoOperations } from '@hcworkspace/ecui/ui-common';
import { TestHelper } from 'libs/ecui/utils-common/src/lib/test/test-helper';
import { By } from '@angular/platform-browser';

describe(CostLibraryImportPopupComponent.name, () => {
  let component: CostLibraryImportPopupComponent;
  let fixture: ComponentFixture<CostLibraryImportPopupComponent>;

  beforeEach(waitForAsync(() => {
    // const appSettingsFacadeStub = <any>{
    //   get userAppData$() {
    //     return of({ value: { settings: { Views: new ViewSettingsDto() } } });
    //   },
    //   saveUserAppSettings: () => {}
    // };

    TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, UiCommonModule, TranslocoTestingModule, HttpClientModule],
      declarations:[CostLibraryImportPopupComponent],
      providers: [
        { provide: TwinePersistConfigService, useValue: {} }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CostLibraryImportPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onOk', () => {
    const spy = spyOn(component.close, 'emit');
    const button = fixture.nativeElement.querySelector("#cost-library-import-popup-okButton");
    button.click();
    expect(spy).not.toHaveBeenCalled();

    //ok button is disabled unless there is at least one mapped field and the filename is not blank
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();
    button.click();
    expect(spy).toHaveBeenCalled();
  });

  it('onCancel', () => {
    const spy = spyOn(component.close, 'emit');
    const button = fixture.nativeElement.querySelector("#cost-library-import-popup-cancelButton");
    button.click();
    expect(spy).toHaveBeenCalled();
  });

  it('clickHasColumnHeadings', () => {
    const checkbox = fixture.nativeElement.querySelector("#hasColumnHeadings") as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(true);
  });

  it('clickHasColumnHeadings with tab sep data', () => {
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();

    const checkbox = fixture.nativeElement.querySelector("#hasColumnHeadings") as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(true);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(false);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(false);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(true);
  });

  it('clickHasColumnHeadings with comma sep data', () => {
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code,Descrip,Unit\r\n0010,Test item,sqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();

    const checkbox = fixture.nativeElement.querySelector("#hasColumnHeadings") as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(true);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(false);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(false);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.costLibraryImportOptions.hasColumnHeadings).toBe(true);
  });

  it('keydown Enter', () => {
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector("#cost-library-import-popup") as HTMLElement;
    const event = new KeyboardEvent("keydown", {key: "Enter"});
    dialog.dispatchEvent(event);
  });

  it('keydown Escape', () => {
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector("#cost-library-import-popup") as HTMLElement;
    const event = new KeyboardEvent("keydown", {key: "Escape"});
    dialog.dispatchEvent(event);
  });

  it('keydown 1', () => {
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector("#cost-library-import-popup") as HTMLElement;
    dialog.focus();

    const event = new KeyboardEvent("keydown", {key: "1"});
    fixture.detectChanges();
    dialog.dispatchEvent(event);
  });

  it('keydown 2', () => {
    const ops = new CostLibraryImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldnames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFields = ["", "Description"];
    ops.filename = "somefile.txt";
    component.costLibraryImportOptions = ops;
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector("#cost-library-import-popup") as HTMLElement;
    dialog.focus();

    const event = new KeyboardEvent("keydown", {key: "2"});
    fixture.detectChanges();
    dialog.dispatchEvent(event);
  });

  it('onChangeFilename', () => {
    const fileInput = fixture.nativeElement.querySelector("#importFilename") as HTMLInputElement;
    const event = new Event("change");
    fileInput.dispatchEvent(event);
    fixture.detectChanges();
  });
});