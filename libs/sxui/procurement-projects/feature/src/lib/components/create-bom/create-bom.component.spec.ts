import { DxSelectBoxModule, DxFileUploaderModule } from 'devextreme-angular';
import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
/* tslint:disable:no-unused-variable */
import { async, ComponentFixture, TestBed, tick } from '@angular/core/testing';

import { CreateBomComponent } from './create-bom.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomConfig, CreateBomSignalrBuilderService, CreateBomSignalRReceiverService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { HubConnection, HubConnectionBuilder, IHubProtocol, ILogger, LogLevel } from '@microsoft/signalr';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CreateBomDefinitionRequest } from '@hcworkspace/sxui/procurement-projects/model';

describe('CreateBomComponent', () => {
  let component: CreateBomComponent;
  let fixture: ComponentFixture<CreateBomComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  const pricingRequestIdSubject = new BehaviorSubject(undefined);
  let hubConnectionOnSpy: jasmine.Spy<(methodName: string, newMethod: (...args: any[]) => void) => void>;

  const dialogRefStub = {
    close() {}
  };

  const signalRServiceStub = MockService(CreateBomSignalRReceiverService, {
    createBomRequest: new BehaviorSubject<string>('aaaa'),
  });

  const mockAuthServiceStub = <any>{
    userName$: of('First Last')
  };

  const mockProjectFacade = <any>{
    createBomDefinition: (bomDefinition: CreateBomDefinitionRequest, file: File) => {},
    
    allUserProjects$: of([{name: 'Company Inc.', id: '1234'}])
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxFileUploaderModule, TranslocoTestingModule],
      declarations: [ CreateBomComponent ],
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: FormBuilder, useFactory: () => formBuilder},
        {
          provide: CreateBomSignalRReceiverService,
          useFactory: () => signalRServiceStub,
        },
        {
          provide: SxuiProjectsFacade,
          useFactory: () => mockProjectFacade,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mockAuthServiceStub,
        },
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

  it('should change the validation when the application is changed', () => {
    
    const fixture = TestBed.createComponent(CreateBomComponent);
    const formSpy = spyOn(component.createBomForm.controls['costCode'], 'setValidators');

    fixture.detectChanges();

    component.createBomForm.patchValue({bomFormat: 'Accubid Classic'});

    fixture.detectChanges();


    expect(formSpy).toHaveBeenCalled();
  })

  it('should clear the validation when the application is changed', () => {
    
    const fixture = TestBed.createComponent(CreateBomComponent);
    const formSpy = spyOn(component.createBomForm.controls['costCode'], 'clearValidators');

    fixture.detectChanges();

    component.createBomForm.patchValue({bomFormat: 'Conest'});

    fixture.detectChanges();


    expect(formSpy).toHaveBeenCalled();
  })

  it('should call the propjects facade on submit', () => {
    
    const fixture = TestBed.createComponent(CreateBomComponent);

    const createSpy = spyOn(component.projectsFacade, 'createBomDefinition');

    component.createBomForm.patchValue({bomName: 'name'});
    component.createBomForm.patchValue({bomDescription: 'description'});
    component.createBomForm.patchValue({bomFormat: 'Accubid Classic'});
    component.createBomForm.patchValue({assignToProject: 'Company Inc.'});

    fixture.detectChanges();

    component.submit();

    fixture.detectChanges();

    expect(createSpy).toHaveBeenCalledOnceWith(
      {
        name: 'name', 
        description: 'description', 
        createdByName: 'First Last',
        sourceId: '',
        applicationName: 'AccubidClassic',
        projectId: '1234'
      }, undefined);

  })

});
