import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';

import { ManageProcurementProjectComponent } from './manage-procurement-project.component';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ErpProjectResponse } from '@hcworkspace/sxui/procurement-projects/model';
import { Paginated } from '@hcworkspace/shared/content/distributor/management/model';
import { ContractorIntegrationService, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { EMPTY, of } from 'rxjs';

describe('ManageProcurementProjectComponent', () => {

  const mockErpProjects1 = {
    itemCount: 2,
    items: [
      {
        id: 'erpProjectId-1',
        name: 'erpProjectName-1',
        erpJobCode: 'erpProjectCode-1'
      },
      {
        id: 'erpProjectId-2',
        name: 'erpProjectName-2',
        erpJobCode: 'erpProjectCode-2'
      }
  ] as ErpProjectResponse[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 2,
    totalPages: 2
  } as Paginated<ErpProjectResponse>

  const mockErpProjects2 = {
    itemCount: 1,
    items: [
      {
        id: 'erpProjectId-1',
        name: 'erpProjectName-1',
        erpJobCode: 'erpProjectCode-1'
      }
  ] as ErpProjectResponse[],
    pageNumber: 1,
    pageSize: 1,
    totalItems: 1,
    totalPages: 1
  } as Paginated<ErpProjectResponse>

  beforeEach(async () => {
    const formBuilder:FormBuilder = new FormBuilder();
    const contractorIntegrationStub = MockService(ContractorIntegrationService, {
      getErpProjects:() => EMPTY
    });
    const projectsFacadeStub = MockService(SxuiProjectsFacade, {
      erpProjects$: EMPTY
    });

    await TestBed.configureTestingModule({
      declarations: [ManageProcurementProjectComponent],
      imports: [TranslocoTestingModule,ReactiveFormsModule, FormsModule],
      providers: [
        {
          provide: ManageProcurementProjectService,
          useFactory: () =>
            MockService(ManageProcurementProjectService, {
              getProjectForm() {
                return formBuilder.group({
                  estimator: [],
                  projectManager:[],
                  internalProjectId:[],
                  accountProjectId:[],
                  erpJobCode:[]
                });
              },
            }),
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: ContractorIntegrationService, useFactory: () => contractorIntegrationStub },
        { provide: SxuiProjectsFacade, useFactory: () => projectsFacadeStub }
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the project form', () => {
    const mangeProcurementProjectService = TestBed.inject(ManageProcurementProjectService);
    const getProjectFormSpy = spyOn(mangeProcurementProjectService, 'getProjectForm').and.callThrough();

    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm.controls.estimator).toBeDefined();
    expect(component.projectForm.controls.projectManager).toBeDefined();
    expect(component.projectForm.controls.internalProjectId).toBeDefined();
    expect(component.projectForm.controls.accountProjectId).toBeDefined();
    expect(component.projectForm.controls.erpJobCode).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });

  it('should get erpProjects from server', () => {
    const projectsFacade = TestBed.inject(SxuiProjectsFacade);
    const service = TestBed.inject(ContractorIntegrationService);

    const expectedResponse = {
      items: [...mockErpProjects1.items, ...mockErpProjects2.items]
    } as Paginated<ErpProjectResponse>

    projectsFacade.erpProjects$ = of(mockErpProjects1);
    spyOn(service, 'getErpProjects').and.returnValue(of(mockErpProjects2));

    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;

    fixture.detectChanges();

    expect(component.erpProjects).toEqual(expectedResponse.items);
  });

  describe('AddCustomItem', () => {
    it('should set value set by user', () => {
      const data = { text: 'new value', customItem: { erpJobCode: '' } };

      const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
      const component = fixture.componentInstance;
      fixture.detectChanges();

      component.addCustomItem(data);

      expect(data.customItem.erpJobCode).toEqual(data.text);
    });

    [
      { text: null },
      { text: undefined }
    ].forEach((testCase) => {
      it('should not set any value when user didn t eneter a value', () => {
        const data = { text: testCase.text, customItem: '' };

        const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
        const component = fixture.componentInstance;
        fixture.detectChanges();

        component.addCustomItem(data);

        expect(data.customItem).toEqual(null);
      });
    });
  });
});
