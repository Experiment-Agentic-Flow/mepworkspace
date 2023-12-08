import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';

import { AdditionalProjectFieldsComponent } from './additional-project-fields.component';
import { AdditionalProjectFieldsService } from '../../../services/additional-project-fields.service';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('AdditionalProjectFieldsComponent', () => {

  beforeEach(async () => {
    const formBuilder:FormBuilder = new FormBuilder();
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
        langs: { en: {} },
        translocoConfig: {
          availableLangs: ['en'],
          defaultLang: 'en',
        }
      }), 
      ReactiveFormsModule, FormsModule, AdditionalProjectFieldsComponent
    ],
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
    const getProjectFormSpy = spyOn(additionalProjectFieldsService, 'getProjectForm').and.callThrough();

    const fixture = TestBed.createComponent(AdditionalProjectFieldsComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm.controls.internalProjectId).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });
});
