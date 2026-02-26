import { DxFileUploaderModule, DxSelectBoxModule } from 'devextreme-angular';
import { FormBuilder } from '@angular/forms';
import { DialogRef } from '@ngneat/dialog';
/* tslint:disable:no-unused-variable */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CreateBomComponent } from './create-bom.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { of, Subject } from 'rxjs';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { CreateBomDefinitionRequest, JobContentsSource } from '@hcworkspace/sxui/procurement-projects/model';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('CreateBomComponent', () => {
  let component: CreateBomComponent;
  let fixture: ComponentFixture<CreateBomComponent>;
  const formBuilder: FormBuilder = new FormBuilder();
  let router: Router;

  const dialogRefStub = {
    close() {},
  };

  const mockAuthServiceStub = <any>{
    userName$: of('First Last'),
  };

  const mockProjectFacade = <any>{
    createBomDefinition: (bomDefinition: CreateBomDefinitionRequest, file: File) => {},
    startBomImport: (bomImportStarted: boolean) => {},

    allUserProjects$: of([{ name: 'Company Inc.', id: '1234' }]),
    selectedProject$: of({ name: 'TestProject' }),
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        DxSelectBoxModule,
        DxFileUploaderModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        RouterTestingModule,
      ],
      declarations: [CreateBomComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: FormBuilder, useFactory: () => formBuilder },
        {
          provide: SxuiProjectsFacade,
          useFactory: () => mockProjectFacade,
        },
        {
          provide: MepAuthenticateFacade,
          useFactory: () => mockAuthServiceStub,
        },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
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
      value: [{ name: 'fileName' }],
    };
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
    const selectedProject = { id: '1234', name: 'Test project' };

    fixture.detectChanges();
    component.createBomForm.patchValue({ assignToProject: selectedProject.id });

    expect(component.assignToProjectControl.value).toEqual(selectedProject.id);
  });

  describe("Form's group validity", () => {
    beforeEach(() => {
      component.createBomForm.patchValue({ bomName: 'name' });
      component.createBomForm.patchValue({ bomDescription: 'description' });
      component.createBomForm.patchValue({ bomFormat: 'Accubid Classic' });
      component.createBomForm.patchValue({ assignToProject: '1234' });
      let event = <any>{
        value: [{ name: 'fileName' }],
      };
      component.uploadFile(event);
    });

    it("should have the 'Create BOM' button disabled when BOM Format is on 'Accubid Classic' with no Cost Code", () => {
      fixture.detectChanges();

      var result = fixture.debugElement.nativeElement.querySelector('#createButton').disabled;

      expect(result).toBeTrue();
    });

    it("should have the 'Create BOM' button enabled when BOM Format is on 'Accubid Classic' with Cost Code", () => {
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
    let isCreatedBomDefinitionSuccessSubject: Subject<any>;

    beforeEach(() => {
      isCreatedBomDefinitionFailureSubject = new Subject();
      isCreatedBomDefinitionSuccessSubject = new Subject();

      toastService = TestBed.inject(MepToastService);
      spyOn(toastService, 'error');

      router = TestBed.inject(Router);
      spyOn(router, 'navigate');
      spyOnProperty(router, 'url', 'get').and.returnValue('/projects');

      projectsFacade = TestBed.inject(SxuiProjectsFacade);
      spyOn(projectsFacade, 'createBomDefinition');
      spyOn(projectsFacade, 'startBomImport');
      projectsFacade.isCreatedBomDefinitionFailure$ = isCreatedBomDefinitionFailureSubject.asObservable();
      projectsFacade.isCreatedBomDefinitionSuccess$ = isCreatedBomDefinitionSuccessSubject.asObservable();
      component.createBomForm.patchValue({ bomName: 'name' });
      component.createBomForm.patchValue({ bomDescription: 'description' });
      component.createBomForm.patchValue({ bomFormat: 'Accubid Classic' });
      component.createBomForm.patchValue({ assignToProject: '1234' });
      component.createBomForm.patchValue({ costCode: 'Cost Code' });
    });

    it('the bom definition should be succesfully created and dialog closed', () => {
      const closeDialogSpy = spyOn<any>(component, 'closeDialog');
      component.submit();
      component.showSpinner = true;
      isCreatedBomDefinitionSuccessSubject.next(true);

      fixture.detectChanges();

      let previousRoute = JSON.parse(sessionStorage.getItem('previousRoute'));

      expect(previousRoute.route).toEqual('/projects');
      expect(projectsFacade.createBomDefinition).toHaveBeenCalledOnceWith(
        {
          name: 'name',
          description: 'description',
          createdByName: 'First Last',
          sourceId: '',
          applicationName: 'AccubidClassic',
          projectId: '1234',
          costCode: 'Cost Code',
        },
        undefined,
        JobContentsSource.Estimation
      );
      expect(projectsFacade.startBomImport).toHaveBeenCalledOnceWith(true);
      expect(closeDialogSpy).toHaveBeenCalledTimes(1);
    });

    it('the bom definition should not be succesfully created and should be displayed an error message without closing the dialog', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const closeDialogSpy = spyOn<any>(component, 'closeDialog');

      component.submit();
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
          costCode: 'Cost Code',
        },
        undefined,
        JobContentsSource.Estimation
      );

      expect(component.showSpinner).toEqual(false);
      expect(toastService.error).toHaveBeenCalledWith('The BOM name was not successfully created', null, 4000);
      expect(closeDialogSpy).toHaveBeenCalledTimes(0);
    });

    it('the bom definition should display empty file error message without closing the dialog', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const closeDialogSpy = spyOn<any>(component, 'closeDialog');

      spyOn(translocoService, 'translateObject')
        .withArgs('procurementProjects.createBomDialog.emptyFile' as any,)
        .and.returnValue(<any>'The file is empty');

      let event = <any>{
        value: [{ name: 'fileName', size: 0 }],
      };

      component.uploadFile(event);
      expect(component.file.name).toEqual('fileName');
      expect(component.file.size).toEqual(0);
      component.submit();

      fixture.detectChanges();

      expect(projectsFacade.createBomDefinition).toHaveBeenCalledTimes(0);
      expect(component.showSpinner).toEqual(false);
      expect(toastService.error).toHaveBeenCalledWith('The file is empty');
      expect(closeDialogSpy).toHaveBeenCalledTimes(0);
    });
  });
});
