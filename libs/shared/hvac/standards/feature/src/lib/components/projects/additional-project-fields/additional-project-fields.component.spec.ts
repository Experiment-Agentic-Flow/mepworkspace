import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';

import { AdditionalProjectFieldsComponent } from './additional-project-fields.component';
import { AdditionalProjectFieldsService } from '../../../services/additional-project-fields.service';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('AdditionalProjectFieldsComponent', () => {

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, ReactiveFormsModule, FormsModule, AdditionalProjectFieldsComponent],
      providers: [
        {
          provide: AdditionalProjectFieldsService,
          useFactory: () => MockService(AdditionalProjectFieldsService, {
            getProjectForm() {
              return formBuilder.group({
                estimator: [],
                projectManager: [],
                internalProjectId: [],
                accountProjectId: [],
                erpJobCode: []
              });
            },
          }),
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(AdditionalProjectFieldsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should get the project form', () => {
    const additionalProjectFieldsService = TestBed.inject(AdditionalProjectFieldsService);
    let getProjectFormSpy = jest.spyOn(additionalProjectFieldsService, 'getProjectForm');
    const fixture = TestBed.createComponent(AdditionalProjectFieldsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm.controls.internalProjectId).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });
});
