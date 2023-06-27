import { DxSelectBoxModule, DxFileUploaderModule } from 'devextreme-angular';
import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateBomComponent } from './create-bom.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { CreateBomSignalRReceiverService } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BehaviorSubject } from 'rxjs';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';

describe('CreateBomComponent', () => {
  let component: CreateBomComponent;
  let fixture: ComponentFixture<CreateBomComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogRefStub = {
    close() {}
  };

  const signalRServiceStub = MockService(CreateBomSignalRReceiverService, {
    createBomRequest: new BehaviorSubject<string>('aaaa'),
  });

  beforeEach(async() => {
    TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxFileUploaderModule, TranslocoTestingModule],
      declarations: [ CreateBomComponent ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: FormBuilder, useFactory: () => formBuilder},{
          provide: CreateBomSignalRReceiverService,
          useFactory: () => signalRServiceStub,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ]
    })
    .compileComponents();
  });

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
    fixture.debugElement.nativeElement.querySelector('#cancelButton').click();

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
