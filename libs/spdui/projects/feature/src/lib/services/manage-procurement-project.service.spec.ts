import { DatePipe } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';

import { ManageProcurementProjectService } from './manage-procurement-project.service';

describe('ManageProcurementProjectService', () => {
  beforeEach(() => {
    const formBuilderStub: FormBuilder = new FormBuilder();

    TestBed.configureTestingModule({
      providers: [{ provide: FormBuilder, useFactory: () => formBuilderStub }, { provide: DatePipe }],
    });
  });

  it('should be created', () => {
    const service = TestBed.inject(ManageProcurementProjectService);
    expect(service).toBeTruthy();
  });

  it('should create the project form', () => {
    const service = TestBed.inject(ManageProcurementProjectService);

    service.createProjectForm();

    expect(service.projectForm.controls.id).toBeDefined();
    expect(service.projectForm.controls.projectName).toBeDefined();
    expect(service.projectForm.controls.projectDescription).toBeDefined();
    expect(service.projectForm.controls.startDate).toBeDefined();
    expect(service.projectForm.controls.endDate).toBeDefined();
    expect(service.projectForm.controls.projectUsers).toBeDefined();
    expect(service.projectForm.controls.projectAddress).toBeDefined();
    expect(service.projectForm.controls.estimator).toBeDefined();
    expect(service.projectForm.controls.projectManager).toBeDefined();
    expect(service.projectForm.controls.internalProjectId).toBeDefined();
    expect(service.projectForm.controls.accountProjectId).toBeDefined();
    expect(service.projectForm.controls.erpJobCode).toBeDefined();
  });

  it('should get an undefined value if the projectForm was not created', () => {
    const service = TestBed.inject(ManageProcurementProjectService);

    service.getProjectForm();

    expect(service.projectForm).toBeUndefined();
  });

  it('should get the projectForm if it was already created with default values', () => {
    const service = TestBed.inject(ManageProcurementProjectService);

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
      address: { text: 'test', geometry: null },
      procurement: {
        estimator: 'estimator',
        projectManager: 'projectManager',
        internalProjectId: 'internalProjectId',
        accountProjectId: 'accountProjectId',
        suppliers: [],
        erpJobCode: 'erpJobCode',
      },
    } as any;

    const service = TestBed.inject(ManageProcurementProjectService);

    const project = service.getProjectFromForm('licenseId', {
      reset: () => {},
      value: {
        id: '123456',
        projectName: 'Test Project',
        projectDescription: 'Test Description',
        endDate: '12/02/2021',
        startDate: '1/02/2021',
        projectUsers: [],
        projectAddress: 'test',
        estimator: 'estimator',
        projectManager: 'projectManager',
        internalProjectId: 'internalProjectId',
        accountProjectId: 'accountProjectId',
        erpJobCode: 'erpJobCode',
      },
    } as any);

    expect(project).toEqual(expectedProject);
  });

  it('should get the projectForm if it was already created with a null address', () => {
    const expectedProject = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      endDate: '12/02/2021',
      startDate: '1/02/2021',
      licenseId: 'licenseId',
      address: { text: null, geometry: null },
      procurement: {
        estimator: 'estimator',
        projectManager: 'projectManager',
        internalProjectId: 'internalProjectId',
        accountProjectId: 'accountProjectId',
        suppliers: [],
        erpJobCode: 'erpJobCode',
      },
    } as any;

    const service = TestBed.inject(ManageProcurementProjectService);

    const project = service.getProjectFromForm('licenseId', {
      reset: () => {},
      value: {
        id: '123456',
        projectName: 'Test Project',
        projectDescription: 'Test Description',
        endDate: '12/02/2021',
        startDate: '1/02/2021',
        projectUsers: [],
        projectAddress: null,
        estimator: 'estimator',
        projectManager: 'projectManager',
        internalProjectId: 'internalProjectId',
        accountProjectId: 'accountProjectId',
        erpJobCode: 'erpJobCode',
      },
    } as any);

    expect(project).toEqual(expectedProject);
  });

  it('should get the projectForm if it was already created but procurement is empty if form values do not exist', () => {
    const expectedProject = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      endDate: '12/02/2021',
      startDate: '1/02/2021',
      licenseId: 'licenseId',
      address: { text: 'test', geometry: null },
      procurement: {
        estimator: '',
        projectManager: '',
        internalProjectId: '',
        accountProjectId: '',
        suppliers: [],
        erpJobCode: '',
      },
    } as any;

    const service = TestBed.inject(ManageProcurementProjectService);

    const project = service.getProjectFromForm('licenseId', {
      reset: () => {},
      value: {
        id: '123456',
        projectName: 'Test Project',
        projectDescription: 'Test Description',
        endDate: '12/02/2021',
        startDate: '1/02/2021',
        projectUsers: [],
        projectAddress: 'test',
        estimator: null,
        projectManager: null,
        internalProjectId: null,
        accountProjectId: null,
        erpJobCode: null,
      } as any,
    } as any);

    expect(project).toEqual(expectedProject);
  });

  it('should get the projectForm if the dates are provided as date objects', () => {
    const expectedProject = {
      id: '111',
      name: 'Test Date Project',
      description: 'Test Date Description',
      endDate: '2022-10-01',
      startDate: '2022-10-01',
      licenseId: 'licenseId',
      address: { text: null, geometry: null },
      procurement: {
        estimator: '',
        projectManager: '',
        internalProjectId: '',
        accountProjectId: '',
        suppliers: [],
        erpJobCode: '',
      },
    } as any;

    const service = TestBed.inject(ManageProcurementProjectService);

    const project = service.getProjectFromForm('licenseId', {
      reset: () => {},
      value: {
        id: '111',
        projectName: 'Test Date Project',
        projectDescription: 'Test Date Description',
        endDate: new Date(2022, 9, 1, 22, 0, 0), // Will trigger special handling
        startDate: new Date(2022, 9, 1, 0, 0, 0), // Will trigger special handling
      } as any,
    } as any);

    expect(project).toEqual(expectedProject);
  });

  it('should get the projectForm if the dates are provided as null or undefined objects', () => {
    const expectedProject = {
      id: '111',
      name: 'Test Date Project',
      description: 'Test Date Description',
      endDate: null,
      startDate: null,
      licenseId: 'licenseId',
      address: { text: null, geometry: null },
      procurement: {
        estimator: '',
        projectManager: '',
        internalProjectId: '',
        accountProjectId: '',
        suppliers: [],
        erpJobCode: '',
      },
    } as any;

    const service = TestBed.inject(ManageProcurementProjectService);

    const project = service.getProjectFromForm('licenseId', {
      reset: () => {},
      value: {
        id: '111',
        projectName: 'Test Date Project',
        projectDescription: 'Test Date Description',
        endDate: undefined, // Will trigger special handling
        startDate: null, // Will trigger special handling
      } as any,
    } as any);

    expect(project).toEqual(expectedProject);
  });

  it('should patch the form values when project data is fully defined', () => {
    const procurementProject = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      startDate: '1/02/2021',
      endDate: '12/02/2021',
      address: { text: 'test', geometry: null },
      procurement: {
        estimator: 'estimator',
        projectManager: 'projectManager',
        internalProjectId: 'internalProjectId',
        accountProjectId: 'accountProjectId',
        suppliers: [],
        erpJobCode: 'erpJobCode',
      },
    };

    const service = TestBed.inject(ManageProcurementProjectService);
    service.createProjectForm();

    service.patchFormValue(service.projectForm, procurementProject as any, []);

    expect(service.projectForm.get('id').value).toEqual('123456');
    expect(service.projectForm.get('projectName').value).toEqual('Test Project');
    expect(service.projectForm.get('projectDescription').value).toEqual('Test Description');
    expect(service.projectForm.get('startDate').value).toEqual('1/02/2021');
    expect(service.projectForm.get('endDate').value).toEqual('12/02/2021');
    expect(service.projectForm.get('projectUsers').value).toEqual([]);
    expect(service.projectForm.get('projectAddress').value).toEqual('test');
    expect(service.projectForm.get('estimator').value).toEqual('estimator');
    expect(service.projectForm.get('projectManager').value).toEqual('projectManager');
    expect(service.projectForm.get('internalProjectId').value).toEqual('internalProjectId');
    expect(service.projectForm.get('accountProjectId').value).toEqual('accountProjectId');
    expect(service.projectForm.get('erpJobCode').value).toEqual('erpJobCode');
  });

  it('should patch the form values when project data is undefined', () => {
    const service = TestBed.inject(ManageProcurementProjectService);
    service.createProjectForm();

    service.patchFormValue(service.projectForm, undefined, []);

    expect(service.projectForm.get('id').value).toBeUndefined();
    expect(service.projectForm.get('projectName').value).toEqual('');
    expect(service.projectForm.get('projectDescription').value).toEqual('');
    expect(service.projectForm.get('startDate').value).toEqual(null);
    expect(service.projectForm.get('endDate').value).toEqual(null);
    expect(service.projectForm.get('projectUsers').value).toEqual([]);
    expect(service.projectForm.get('projectAddress').value).toEqual(null);
    expect(service.projectForm.get('estimator').value).toEqual(null);
    expect(service.projectForm.get('projectManager').value).toEqual(null);
    expect(service.projectForm.get('internalProjectId').value).toEqual(null);
    expect(service.projectForm.get('accountProjectId').value).toEqual(null);
    expect(service.projectForm.get('erpJobCode').value).toEqual(null);
  });

  it('should patch the form values when project data is defined but procurement is undefined', () => {
    const procurementProject = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      startDate: '1/02/2021',
      endDate: '12/02/2021',
      procurement: null,
    };

    const service = TestBed.inject(ManageProcurementProjectService);
    service.createProjectForm();

    service.patchFormValue(service.projectForm, procurementProject as any, []);

    expect(service.projectForm.get('id').value).toEqual('123456');
    expect(service.projectForm.get('projectName').value).toEqual('Test Project');
    expect(service.projectForm.get('projectDescription').value).toEqual('Test Description');
    expect(service.projectForm.get('startDate').value).toEqual('1/02/2021');
    expect(service.projectForm.get('endDate').value).toEqual('12/02/2021');
    expect(service.projectForm.get('projectUsers').value).toEqual([]);
    expect(service.projectForm.get('estimator').value).toEqual(null);
    expect(service.projectForm.get('projectManager').value).toEqual(null);
    expect(service.projectForm.get('internalProjectId').value).toEqual(null);
    expect(service.projectForm.get('accountProjectId').value).toEqual(null);
    expect(service.projectForm.get('erpJobCode').value).toEqual(null);
  });

  it('should patch the form values when project data is defined but procurement is defined and empty', () => {
    const procurementProject = {
      id: '123456',
      name: 'Test Project',
      description: 'Test Description',
      startDate: '1/02/2021',
      endDate: '12/02/2021',
      procurement: {
        estimator: undefined,
        projectManager: undefined,
        internalProjectId: undefined,
        accountProjectId: undefined,
        suppliers: [],
        erpJobCode: undefined,
      },
    };

    const service = TestBed.inject(ManageProcurementProjectService);
    service.createProjectForm();

    service.patchFormValue(service.projectForm, procurementProject as any, []);

    expect(service.projectForm.get('id').value).toEqual('123456');
    expect(service.projectForm.get('projectName').value).toEqual('Test Project');
    expect(service.projectForm.get('projectDescription').value).toEqual('Test Description');
    expect(service.projectForm.get('startDate').value).toEqual('1/02/2021');
    expect(service.projectForm.get('endDate').value).toEqual('12/02/2021');
    expect(service.projectForm.get('projectUsers').value).toEqual([]);
    expect(service.projectForm.get('estimator').value).toEqual(null);
    expect(service.projectForm.get('projectManager').value).toEqual(null);
    expect(service.projectForm.get('internalProjectId').value).toEqual(null);
    expect(service.projectForm.get('accountProjectId').value).toEqual(null);
    expect(service.projectForm.get('erpJobCode').value).toEqual(null);
  });

  describe('whitespaceValidator()', () => {
    [
      { control: null, expected: { whitespace: true } },
      { control: { value: null }, expected: { whitespace: true } },
      { control: { value: '   ' }, expected: { whitespace: true } },
      { control: { value: '' }, expected: { whitespace: true } },
    ].forEach(({ control, expected }) => {
      it(`should return an error when control value is falsy or whitespace`, () => {
        const service = TestBed.inject(ManageProcurementProjectService);
        const mockControl = control as any;
        const result = service.whitespaceValidator(mockControl);
        expect(result).toEqual(expected);
      });
    });

    [
      { control: { value: 'asdf' }, expected: null },
      { control: { value: '   asdf    qwerty    ' }, expected: null },
    ].forEach(({ control, expected }) => {
      it(`should return null when control value is valid`, () => {
        const service = TestBed.inject(ManageProcurementProjectService);
        const mockControl = control as any;
        const result = service.whitespaceValidator(mockControl);
        expect(result).toBe(expected);
      });
    });
  });
});
