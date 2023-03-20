import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';

import { ManageProcurementProjectComponent } from './manage-procurement-project.component';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('ManageProcurementProjectComponent', () => {

  beforeEach(async () => {
    const formBuilder:FormBuilder = new FormBuilder();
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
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
});
