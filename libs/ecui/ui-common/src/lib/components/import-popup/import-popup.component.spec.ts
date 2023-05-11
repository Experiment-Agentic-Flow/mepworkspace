import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ImportOptions, ImportPopupComponent } from './import-popup.component';
import { HttpClientModule } from '@angular/common/http';
import { UiCommonModule } from '@hcworkspace/ecui/ui-common';

describe(ImportPopupComponent.name, () => {
  let component: ImportPopupComponent;
  let fixture: ComponentFixture<ImportPopupComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [FormsModule, RouterTestingModule, UiCommonModule, TranslocoTestingModule, HttpClientModule],
      declarations:[ImportPopupComponent],
      providers: []
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(ImportPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('onOk', () => {
    //const spy = spyOn(component.close, 'emit');
    const id = component.id + "-okButton";
    const button = fixture.nativeElement.querySelector("#" + id);

    //ok button is disabled unless there is at least one mapped field and the filename is not blank
    const ops = new ImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["Code", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();
    button.click();
    expect(component.showWarningMessage).toBeFalsy();
    // fixture.detectChanges();
    // expect(spy).toHaveBeenCalled();
  });

  it('onCancel', () => {
    //const spy = spyOn(component.close, 'emit');
    const id = component.id + "-cancelButton";
    const button = fixture.nativeElement.querySelector("#" + id);
    button.click();
    // fixture.detectChanges();
    // expect(spy).toHaveBeenCalled();
  });

  it('clickHasColumnHeadings', () => {
    const id = component.id + "-has-column-headings"
    const checkbox = fixture.nativeElement.querySelector("#" + id) as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.importOptions.hasColumnHeadings).toBe(true);
  });

  it('clickHasColumnHeadings with tab sep data', () => {
    const ops = new ImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();

    const id = component.id + "-has-column-headings"
    const checkbox = fixture.nativeElement.querySelector("#" + id) as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.importOptions.hasColumnHeadings).toBe(true);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(false);
    expect(component.importOptions.hasColumnHeadings).toBe(false);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.importOptions.hasColumnHeadings).toBe(true);
  });

  it('clickHasColumnHeadings with comma sep data', () => {
    const ops = new ImportOptions();
    ops.textData = "Code,Descrip,Unit\r\n0010,Test item,sqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();

    const id = component.id + "-has-column-headings"
    const checkbox = fixture.nativeElement.querySelector("#" + id) as HTMLInputElement;
    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.importOptions.hasColumnHeadings).toBe(true);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(false);
    expect(component.importOptions.hasColumnHeadings).toBe(false);

    checkbox.click();
    fixture.detectChanges();
    expect(checkbox.checked).toBe(true);
    expect(component.importOptions.hasColumnHeadings).toBe(true);
  });

  it('keydown Enter', () => {
    const ops = new ImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();

    const id = component.id;
    const dialog = fixture.nativeElement.querySelector("#" + id) as HTMLElement;
    const event = new KeyboardEvent("keydown", {key: "Enter"});
    dialog.dispatchEvent(event);
    expect(component.showWarningMessage).toBeTruthy();
  });

  it('keydown Escape', () => {
    const ops = new ImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();

    const id = component.id;
    const dialog = fixture.nativeElement.querySelector("#" + id) as HTMLElement;
    const event = new KeyboardEvent("keydown", {key: "Escape"});
    dialog.dispatchEvent(event);
  });

  it('keydown 1', () => {
    const ops = new ImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();

    const id = component.id;
    const dialog = fixture.nativeElement.querySelector("#" + id) as HTMLElement;
    dialog.focus();

    const event = new KeyboardEvent("keydown", {key: "1"});
    fixture.detectChanges();
    dialog.dispatchEvent(event);
  });

  it('keydown 2', () => {
    const ops = new ImportOptions();
    ops.textData = "Code\tDescrip\tUnit\r\n0010\tTest item\tsqft";
    ops.availableFieldNames = ["code", "description", "unit"];
    ops.availableFieldDisplayNames = ["Code", "Description", "Unit"];
    ops.mappedFieldNames = ["", "Description"];
    ops.filename = "somefile.txt";
    component.importOptions = ops;
    fixture.detectChanges();

    const id = component.id;
    const dialog = fixture.nativeElement.querySelector("#" + id) as HTMLElement;
    dialog.focus();

    const event = new KeyboardEvent("keydown", {key: "2"});
    fixture.detectChanges();
    dialog.dispatchEvent(event);
  });

  it('onChangeFilename', () => {
    const id = component.id + "-import-filename";
    const fileInput = fixture.nativeElement.querySelector("#" + id) as HTMLInputElement;
    const event = new Event("change");
    fileInput.dispatchEvent(event);
    fixture.detectChanges();
  });

  it('onValidateSelectedListItem', ()=> {
    component.onValidateSelectedListItem();
    expect(component.showWarningMessage).toBeFalsy();
  });

});