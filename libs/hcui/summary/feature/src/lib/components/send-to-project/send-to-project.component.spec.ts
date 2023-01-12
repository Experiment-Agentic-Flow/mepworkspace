import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ProjectsFacade } from '@hcworkspace/shared/platform/projects/data-access';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { DialogRef } from '@ngneat/dialog';
import { TRANSLOCO_CONFIG, TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { EMPTY, of } from 'rxjs';

import { SendToProjectComponent } from './send-to-project.component';

describe('SendToProjectComponent', () => {
  let component: SendToProjectComponent;
  let fixture: ComponentFixture<SendToProjectComponent>;
  const formBuilder: FormBuilder = new FormBuilder();

  const dialogRefStub = {
    close() {},
    data: { selectProjectInput: '' },
  };

  beforeEach(async () => {
    const projectsFacadeStub = <any>{
      selectedProject$: EMPTY,
    };

    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule, FormsModule],
      declarations: [SendToProjectComponent],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: FormBuilder, useFactory: () => formBuilder },
        { provide: DialogRef, useFactory: () => dialogRefStub },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SendToProjectComponent);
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

    const fixture = TestBed.createComponent(SendToProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.selectedProject).toEqual(expectedSelectedProject);
  });

  it('should set the current project with the currently selected one', () => {
    const expectedProject = { id: 'project-id', name: 'Project Name' } as ProjectResponse;
    const projectsFacade = TestBed.inject(ProjectsFacade);
    projectsFacade.selectedProject$ = of(expectedProject);

    const fixture = TestBed.createComponent(SendToProjectComponent);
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
    const dialogRefSpy = spyOn(dialogRefStub, 'close');
    const cancelButton = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLElement;

    cancelButton.click();
    fixture.detectChanges();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  it('should close request connection dialog when the user submits the form', () => {
    const dialogRefSpy = spyOn(dialogRefStub, 'close');

    component.onSubmitForm();

    expect(dialogRefSpy).toHaveBeenCalled();
  });

  it('should translate the title', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.selectProject', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SendToProjectComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#modalTitle') as HTMLHeadingElement;

    expect(titleLabel.innerText).toEqual('translated');
  });

  it('should translate the description', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.instructiveText', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SendToProjectComponent);
    fixture.detectChanges();

    const titleLabel = fixture.debugElement.nativeElement.querySelector('#modalDescription') as HTMLHeadingElement;

    expect(titleLabel.innerText).toEqual('translated');
  });

  it('should translate the project input label', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.currentProject', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SendToProjectComponent);
    fixture.detectChanges();

    const projectLabel = fixture.debugElement.nativeElement.querySelector('#selectProjectLabel') as HTMLLabelElement;

    expect(projectLabel.innerText).toEqual('translated');
  });

  it('should translate the cancel button', () => {
    const translocoService = TestBed.inject(TranslocoService);
    translocoService.translate = jasmine
      .createSpy('translate')
      .and.returnValue('')
      .withArgs('projects.cancel', undefined, 'en')
      .and.returnValue('translated');

    const fixture = TestBed.createComponent(SendToProjectComponent);
    fixture.detectChanges();

    const cancelButton = fixture.debugElement.nativeElement.querySelector('#cancelButton') as HTMLButtonElement;

    expect(cancelButton.innerText).toEqual('translated');
  });
});
