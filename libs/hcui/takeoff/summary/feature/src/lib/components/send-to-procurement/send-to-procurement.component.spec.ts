import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { SelectProjectComponent } from '@hcworkspace/shared/platform/projects/feature';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';

import { SendToProcurementComponent } from './send-to-procurement.component';

describe('SendToProcurementComponent', () => {
  let component: SendToProcurementComponent;
  let fixture: ComponentFixture<SendToProcurementComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogRefStub = {
    close() {},
    data: { selectProjectInput: '' },
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    const projectsFacadeStub = <any>{
      selectedProject$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        ReactiveFormsModule,
        FormsModule,
      ],
      declarations: [SendToProcurementComponent, MockComponent(SelectProjectComponent)],
      providers: [
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SendToProcurementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the selected project to the current project', () => {
    const expectedSelectedProject = { id: 'project-id', name: 'Project Name' } as ProjectResponse;
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProject$ = of(expectedSelectedProject);

    const fixture = TestBed.createComponent(SendToProcurementComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedProject).toEqual(expectedSelectedProject);
  });

  it('should set the current project with the currently selected one', () => {
    const expectedProject = { id: 'project-id', name: 'Project Name' } as ProjectResponse;
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProject$ = of(expectedProject);

    const fixture = TestBed.createComponent(SendToProcurementComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    const currentProject = fixture.debugElement.nativeElement.querySelector("[data-test='current-project']");
    expect(currentProject).toBeTruthy();
    expect(currentProject.innerHTML).toBe(expectedProject.name);
    expect(component.currentProject).toEqual(expectedProject);
  });

  it('should change the current selected project when the user selects a project from dropdown', () => {
    const expectedSelectedProject = { id: 'project-id', name: 'Project Name' } as ProjectResponse;

    component.onSelectedProjectChanged(expectedSelectedProject);

    expect(component.selectedProject).toEqual(expectedSelectedProject);
  });

  it('should close request connection dialog when the user cancels form', () => {
    const dialogRefSpy = jest.spyOn(dialogRefStub, 'close');
    const cancelButton = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLElement;

    cancelButton.click();
    fixture.detectChanges();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  it('should close request connection dialog when the user submits the form', () => {
    const dialogRefSpy = jest.spyOn(dialogRefStub, 'close');

    component.onSubmitForm();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  it('should translate the title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jest
      .fn()
      .mockReturnValue('')
      .mockImplementation(() => {
        ['summary.sendToProcurement.selectProject', undefined, 'en'];
      })
      .mockReturnValue('translated');

    const fixture = TestBed.createComponent(SendToProcurementComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#modalTitle') as HTMLHeadingElement;

    expect(titleLabel.innerHTML.trim()).toEqual('translated');
  });

  it('should translate the description', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jest
      .fn()
      .mockReturnValue('')
      .mockImplementation(() => {
        ['summary.sendToProcurement.instructiveText', undefined, 'en'];
      })
      .mockReturnValue('translated');

    const fixture = TestBed.createComponent(SendToProcurementComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#modalDescription') as HTMLHeadingElement;

    expect(titleLabel.innerHTML.trim()).toEqual('translated');
  });

  it('should translate the project input label', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jest
      .fn()
      .mockReturnValue('')
      .mockImplementation(() => {
        ['summary.sendToProcurement.currentProject', undefined, 'en'];
      })
      .mockReturnValue('translated');

    const fixture = TestBed.createComponent(SendToProcurementComponent);
    fixture.detectChanges();

    const projectLabel = fixture.debugElement.nativeElement.querySelector('#selectProjectLabel') as HTMLLabelElement;

    expect(projectLabel.textContent).toEqual('translated');
  });

  it('should translate the cancel button', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jest
      .fn()
      .mockReturnValue('')
      .mockImplementation(() => {
        ['summary.sendToProcurement.cancel', undefined, 'en'];
      })
      .mockReturnValue('translated');

    const fixture = TestBed.createComponent(SendToProcurementComponent);
    fixture.detectChanges();

    const cancelButton = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLButtonElement;

    expect(cancelButton.innerHTML.trim()).toEqual('translated');
  });
});
