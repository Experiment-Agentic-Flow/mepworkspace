import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormControl } from '@angular/forms';

import { ManageProjectService } from './manage-project.service';

describe('ManageProjectService', () => {
  beforeEach(() => {
    const formBuilderStub: FormBuilder = new FormBuilder();

    TestBed.configureTestingModule({
      providers: [{ provide: FormBuilder, useFactory: () => formBuilderStub }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(ManageProjectService);
    expect(service).toBeTruthy();
  });

  it('should create the project form', () => {
    const service = TestBed.inject(ManageProjectService);

    service.createProjectForm();

    expect(service.projectForm.controls.id).toBeDefined();
    expect(service.projectForm.controls.projectName).toBeDefined();
    expect(service.projectForm.controls.projectDescription).toBeDefined();
    expect(service.projectForm.controls.startDate).toBeDefined();
    expect(service.projectForm.controls.endDate).toBeDefined();
    expect(service.projectForm.controls.projectUsers).toBeDefined();
  });

  it('should get an undefined value if the projectForm was not created', () => {
    const service = TestBed.inject(ManageProjectService);

    service.getProjectForm();

    expect(service.projectForm).toBeUndefined();
  });

  it('should get the projectForm if it was already created with default values', () => {
    const service = TestBed.inject(ManageProjectService);

    service.createProjectForm();
    const expected = service.getProjectForm();

    expect(expected).toEqual(service.projectForm);
  });

  it('should get the projectForm if it was already created', () => {
    const expectedProject = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      endDate: '12/02/2021',
      startDate: '1/02/2021',
      licenseId: 'licenseId',
    };

    const service = TestBed.inject(ManageProjectService);

    const project = service.getProjectFromForm('licenseId', <any>{
      reset() { },
      value: {
        id: '123456',
        projectName: 'Test Project',
        projectDescription: 'Test Description',
        endDate: '12/02/2021',
        startDate: '1/02/2021',
        projectUsers: [],
      },
    }, 'addressUuid');

    expect(project).toEqual(expectedProject);
  });

  it('should patch the form values when project data is fully defined', () => {
    const project = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      startDate: '1/02/2021',
      endDate: '12/02/2021',
    };

    const service = TestBed.inject(ManageProjectService);
    service.createProjectForm();

    service.patchFormValue(service.projectForm, <any>project, []);

    expect(service.projectForm.get('id').value).toEqual('123456');
    expect(service.projectForm.get('projectName').value).toEqual('Test Project');
    expect(service.projectForm.get('projectDescription').value).toEqual('Test Description');
    expect(service.projectForm.get('startDate').value).toEqual('1/02/2021');
    expect(service.projectForm.get('endDate').value).toEqual('12/02/2021');
    expect(service.projectForm.get('projectUsers').value).toEqual([]);
  });

  it('should patch the form values when project data is undefined', () => {
    const service = TestBed.inject(ManageProjectService);
    service.createProjectForm();

    service.patchFormValue(service.projectForm, undefined, []);

    expect(service.projectForm.get('id').value).toBeUndefined();
    expect(service.projectForm.get('projectName').value).toEqual('');
    expect(service.projectForm.get('projectDescription').value).toEqual('');
    expect(service.projectForm.get('startDate').value).toEqual(null);
    expect(service.projectForm.get('endDate').value).toEqual(null);
    expect(service.projectForm.get('projectUsers').value).toEqual([]);
  });

  describe('whitespaceValidator()', () => {
    [
      { control: null, expected: { whitespace: true } },
      { control: { value: null }, expected: { whitespace: true } },
      { control: { value: '   ' }, expected: { whitespace: true } },
      { control: { value: '' }, expected: { whitespace: true } },
    ].forEach(({ control, expected }) => {
      it(`should return an error when control value is falsy or whitespace`, () => {
        const service = TestBed.inject(ManageProjectService);
        const mockControl = <any>control;
        const result = service.whitespaceValidator(mockControl);
        expect(result).toEqual(expected);
      });
    });

    [
      { control: { value: 'asdf' }, expected: null },
      { control: { value: '   asdf    qwerty    ' }, expected: null },
    ].forEach(({ control, expected }) => {
      it(`should return null when control value is valid`, () => {
        const service = TestBed.inject(ManageProjectService);
        const mockControl = <any>control;
        const result = service.whitespaceValidator(mockControl);
        expect(result).toBe(expected);
      });
    });
  });
  describe('projectNameValidator()', () => {
    it('should return null when the control value does not contain invalid characters', () => {

      const service = TestBed.inject(ManageProjectService);
      const control = new FormControl('ValidProjectName');

      const result = service.projectNameValidator(control);

      expect(result).toBeNull();
    });

    [
      { controlValue: "/" },
      { controlValue: ":" },
      { controlValue: "*" },
      { controlValue: "?" },
      { controlValue: "<" },
      { controlValue: ">" },
      { controlValue: "|" },
      { controlValue: '"'},

    ].forEach(({ controlValue }) => {
      it(`should return an error object when the control value contains invalid characters like this ${controlValue}`, () => {
        const service = TestBed.inject(ManageProjectService);
        const control = new FormControl(controlValue);

        const result = service.projectNameValidator(control);

        expect(result).toEqual({ invalidProjectName: true });

      });
    });
  });

  it('should have two validators whitespaceValidator and projectNameValidator assigned to projectName', () => {
    const service = TestBed.inject(ManageProjectService);
    service.createProjectForm();
    const hasWhitespaceValidator = service.projectForm.get('projectName').hasValidator(service.whitespaceValidator);
    const hasProjectNameValidator = service.projectForm.get('projectName').hasValidator(service.projectNameValidator);
    expect(hasWhitespaceValidator).toEqual(true);
    expect(hasProjectNameValidator).toEqual(true);

  });

  it('should have a projectNameValidator assigned to projectName', () => {
    const service = TestBed.inject(ManageProjectService);
    service.createProjectForm();
    const control = service.projectForm.get('projectName');
    control.setValue('Invalid/Project:Name*');

    const errors = control.errors;

    expect(errors.invalidProjectName).toBeTruthy();
  });

});
