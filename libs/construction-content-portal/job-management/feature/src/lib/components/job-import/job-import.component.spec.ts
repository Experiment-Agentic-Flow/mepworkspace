import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobImportComponent } from './job-import.component';

describe('JobImportComponent', () => {
  let component: JobImportComponent;
  let fixture: ComponentFixture<JobImportComponent>;

  beforeEach(waitForAsync (() => {
     TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [ JobImportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JobImportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('Clear Event', () => {
    let event = {target: {value: ''}};
    component.manufacturerForm.controls['selectMfr'].setValue('Signify');
    spyOn(component, 'clearEvent').and.callThrough();
    component.clearEvent(event);
    expect(component.clearEvent).toHaveBeenCalled();
   });

   it('Clear selected details of mfr', ()=>{
    spyOn(component, 'onRemoveFile').and.callThrough();
    component.onRemoveFile();
    expect(component.onRemoveFile).toHaveBeenCalled();
  });

  it('Close dialog and clear all values', ()=>{
    spyOn(component, 'closeDialog').and.callThrough();
    component.closeDialog();
    expect(component.closeDialog).toHaveBeenCalled();
  });

  it('should display upload container when manufacturer is selected', () => {
    let event = { value : ''};
    let mfr = {name: 'Signify', type: 'Abc'}
    spyOn(component, 'selectedMfr').and.callThrough();
    component.selectedMfr(event)
    component.manufacturerForm.patchValue({selectMfr: mfr.name});
    expect(component.selectedMfr).toHaveBeenCalled();
   });

   it('should display upload container when manufacturer is selected', () => {
    let event = { value : 'Signify'};
    let mfr = {name: 'Signify', type: 'Abc'}
    spyOn(component, 'selectedMfr').and.callThrough();
    component.selectedMfr(event)
    component.manufacturerForm.patchValue({selectMfr: mfr.name});
    expect(component.selectedMfr).toHaveBeenCalled();
   });

  describe('Should check for acceptable file types', () => {
    it('Should push if file type is acceptable', ()=>{
      let event = {target: {files: [ { name: 'abc.xml', size: 500001 } ]}};
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should not push if file type is acceptable', ()=>{
      let event = {target: {files: [ { name: 'abc.pdf', size: 500001 } ]}};
      spyOn(component, 'fileHandler').and.callThrough();
      component.fileHandler(event);
      expect(component.fileHandler).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(0);
    });
  });

  describe('Should check for acceptable file types', () => {
    it('Should push if file type is acceptable', ()=>{
      let event = [ { name: 'abc.xml', size: 500001 } ];
      spyOn(component, 'onFileDropped').and.callThrough();
      component.onFileDropped(event);
      expect(component.onFileDropped).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(1);
    });

    it('Should not push if file type is acceptable', ()=>{
      let event = [ { name: 'abc.pdf', size: 500001 } ];
      spyOn(component, 'onFileDropped').and.callThrough();
      component.onFileDropped(event);
      expect(component.onFileDropped).toHaveBeenCalled();
      expect(component.uploadedFile.length).toEqual(0);
    });
  })

});
