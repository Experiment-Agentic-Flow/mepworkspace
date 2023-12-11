import { DxSelectBoxModule, DxFileUploaderModule } from 'devextreme-angular';
import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
/* tslint:disable:no-unused-variable */
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateBomComponent } from './create-bom.component';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { CreateBomSignalRReceiverService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { EMPTY, Subject, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CreateBomDefinitionRequest, JobContentsSource } from '@hcworkspace/sxui/procurement-projects/model';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('CreateBomComponent', () => {
  let component: CreateBomComponent;
  let fixture: ComponentFixture<CreateBomComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  let router: Router;

  const dialogRefStub = {
    close() { }
  };

  const signalRServiceStub = MockService(CreateBomSignalRReceiverService, {
    createBomRequest$: EMPTY,
    createBomSuccess$: EMPTY,
    createBomFailed$: EMPTY
  });

  const mockAuthServiceStub = <any>{
    userName$: of('First Last')
  };

  const mockProjectFacade = <any>{
    createBomDefinition: (bomDefinition: CreateBomDefinitionRequest, file: File) => { },

    allUserProjects$: of([{ name: 'Company Inc.', id: '1234' }]),
    selectedProject$: of({ name: 'TestProject' }),
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [DxSelectBoxModule, DxFileUploaderModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule
      ],
      declarations: [CreateBomComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: FormBuilder, useFactory: () => formBuilder },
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
  });

  it('should set text visibility from div to false when uploading a file', () => {
    let event = <any>{
      value: [
        { name: "fileName" }
      ]
    }
    const fixture = TestBed.createComponent(CreateBomComponent);
    fixture.detectChanges();
    component.uploadFile(event);

    expect(component.textVisible).toBe(false);
    expect(component.fileName).toBe('fileName');
  });

  it('should enable the validation when the application is changed', () => {

    const fixture = TestBed.createComponent(CreateBomComponent);
    const formSpy = spyOn(component.createBomForm.controls['costCode'], 'enable');

    fixture.detectChanges();

    component.createBomForm.patchValue({ bomFormat: 'Accubid Classic' });

    fixture.detectChanges();


    expect(formSpy).toHaveBeenCalled();
  });

  it('should disable the validation when the application is changed', () => {

    const fixture = TestBed.createComponent(CreateBomComponent);
    const formSpy = spyOn(component.createBomForm.controls['costCode'], 'disable');

    fixture.detectChanges();

    component.createBomForm.patchValue({ bomFormat: 'Conest' });

    fixture.detectChanges();


    expect(formSpy).toHaveBeenCalled();
  });

  it('should auto-select a value in the assignToPoject dropdown based on selectedProject', () => {
    const selectedProject = { name: 'TestProject' };
    let projectsFacade: SxuiProjectsFacade;
    projectsFacade = TestBed.inject(SxuiProjectsFacade);

    fixture.detectChanges();

    expect(component.assignToProjectControl.value).toEqual(selectedProject.name);
  });

  describe('Form\'s group validity', () => {
    beforeEach(() => {
      component.createBomForm.patchValue({ bomName: 'name' });
      component.createBomForm.patchValue({ bomDescription: 'description' });
      component.createBomForm.patchValue({ bomFormat: 'Accubid Classic' });
      component.createBomForm.patchValue({ assignToProject: 'Company Inc.' });
      let event = <any>{
        value: [
          { name: "fileName" }
        ]
      }
      component.uploadFile(event);
    });

    it('should have the \'Create BOM\' button disabled when BOM Format is on \'Accubid Classic\' with no Cost Code', () => {
      fixture.detectChanges();

      var result = fixture.debugElement.nativeElement.querySelector('#createButton').disabled;

      expect(result).toBeTrue();
    });

    it('should have the \'Create BOM\' button enabled when BOM Format is on \'Accubid Classic\' with Cost Code', () => {
      component.createBomForm.patchValue({ costCode: 'Cost Code' });

      fixture.detectChanges();

      var result = fixture.debugElement.nativeElement.querySelector('#createButton').disabled;

      expect(result).toBeFalse();
    });
  });

  describe('OnSubmit', () => {
    let toastService: MepToastService;
    let projectsFacade: SxuiProjectsFacade;
    let isCreatedBomDefinitionFailureSubject: Subject<any>;

    beforeEach(() => {
      isCreatedBomDefinitionFailureSubject = new Subject();

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');

      router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/projects');

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'createBomDefinition');
      projectsFacade.isCreatedBomDefinitionFailure$ = isCreatedBomDefinitionFailureSubject.asObservable();

      component.createBomForm.patchValue({ bomName: 'name' });
      component.createBomForm.patchValue({ bomDescription: 'description' });
      component.createBomForm.patchValue({ bomFormat: 'Accubid Classic' });
      component.createBomForm.patchValue({ assignToProject: 'Company Inc.' });
      component.createBomForm.patchValue({ costCode: 'Cost Code' });

      component.submit();
    });

    it('the bom should be succesfully created and set previous route', () => {
      component.showSpinner = true;

      fixture.detectChanges();

      let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

      expect(previousRoute.route).toEqual("/projects");
      expect(projectsFacade.createBomDefinition).toHaveBeenCalledOnceWith(
        {
          name: 'name',
          description: 'description',
          createdByName: 'First Last',
          sourceId: '',
          applicationName: 'AccubidClassic',
          projectId: '1234',
          costCode: 'Cost Code'
        }, undefined, JobContentsSource.Estimation);
    });

    it('the bom should not be succesfully created and should be displayed an error message', () => {
      const translocoService = TestBed.inject(TranslocoService);

      spyOn(translocoService, 'translateObject')
        .withArgs('procurementProjects.createBomFailure' as any, { bomName: 'name' } as any)
        .and.returnValue(<any>'The BOM name was not successfully created');

      component.showSpinner = true;
      isCreatedBomDefinitionFailureSubject.next(true);

      fixture.detectChanges();

      expect(projectsFacade.createBomDefinition).toHaveBeenCalledOnceWith(
        {
          name: 'name',
          description: 'description',
          createdByName: 'First Last',
          sourceId: '',
          applicationName: 'AccubidClassic',
          projectId: '1234',
          costCode: 'Cost Code'
        }, undefined, JobContentsSource.Estimation);

      expect(component.showSpinner).toEqual(false);
      expect(toastService.error).toHaveBeenCalledWith('The BOM name was not successfully created', null, 4000);
    });
  });

  describe('SignalR events', () => {
    let signalR: CreateBomSignalRReceiverService;
    let translocoService: TranslocoService;
    let toastService: MepToastService;

    beforeEach(() => {
      signalR = TestBed.inject(CreateBomSignalRReceiverService);
      translocoService = TestBed.inject(TranslocoService);
      toastService = TestBed.inject(MepToastService);

      signalR.createBomRequest = new Subject<string>;
    });

    it('should react to BOM create success and displayed a success toast message', () => {
      const bomId = '7f882a5c-dc14-4248-b85d-059a9dec1b7c';
      const dialogRefSpy = spyOn(dialogRefStub, 'close');
      spyOn(translocoService, 'translate').and.returnValue(<any>'BOM created.');
      spyOn(toastService, 'success');
      const router = TestBed.inject(Router);
      spyOn(router, 'navigate').and.returnValue(Promise.resolve(true) as any);

      signalR.createBomSuccessSubject = new Subject<string>();
      signalR.createBomSuccess$ = signalR.createBomSuccessSubject.asObservable();

      component.ngOnInit();
      fixture.detectChanges();

      signalR.createBomSuccessSubject.next(bomId);

      expect(component.showSpinner).toEqual(false);
      expect(dialogRefSpy).toHaveBeenCalled();
      expect(router.navigate).toHaveBeenCalledWith([`/bom/${bomId}`]);
      expect(toastService.success).toHaveBeenCalledWith('BOM created.');
    });

    it('should react to BOM create failure and displayed an error toast message', () => {
      const closeDialogSpy = spyOn<any>(component, 'closeDialog');
      spyOn(translocoService, 'translate').and.returnValue(<any>'Error processing BOM file.');
      spyOn(toastService, 'error');

      signalR.createBomFailedSubject = new Subject<string>;
      signalR.createBomFailed$ = signalR.createBomFailedSubject.asObservable();

      component.ngOnInit();
      fixture.detectChanges();

      signalR.createBomFailedSubject.next('testReason');
      
      expect(component.showSpinner).toEqual(false);
      expect(closeDialogSpy).toHaveBeenCalledTimes(0);
      expect(toastService.error).toHaveBeenCalledWith('Error processing BOM file.');
    });
  });
});
