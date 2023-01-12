import { DxSelectBoxModule, DxFileUploaderModule } from 'devextreme-angular';
import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed, tick } from '@angular/core/testing';

import { CreateBomComponent } from './create-bom.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('CreateBomComponent', () => {
  let component: CreateBomComponent;
  let fixture: ComponentFixture<CreateBomComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogRefStub = {
    close() {}
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxFileUploaderModule, TranslocoTestingModule],
      declarations: [ CreateBomComponent ],
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: FormBuilder, useFactory: () => formBuilder},
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateBomComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close dialog when the user cancels form', () => {
    const dialogRefSpy = spyOn(dialogRefStub, 'close');
    fixture.debugElement.nativeElement.querySelector('#cancel-button').click();

    fixture.detectChanges();

    expect(dialogRefSpy).toHaveBeenCalled();
  })

  it('should set text visibility from div to false when uploading a file', () => {
    let event = <any>{
      value: [
        {name: "fileName"}
      ]
    }
    const fixture = TestBed.createComponent(CreateBomComponent);
    fixture.detectChanges();
    component.uploadFile(event);

    expect(component.textVisible).toBe(false);
    expect(component.fileName).toBe('fileName');
  })

});
