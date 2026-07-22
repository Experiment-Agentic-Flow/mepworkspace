import { MockService } from 'ng-mocks';
import { provideZoneChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ManageProcurementProjectComponent } from './manage-procurement-project.component';
import { ManageProcurementProjectService } from '../../services/manage-procurement-project.service';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('ManageProcurementProjectComponent', () => {
  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    await TestBed.configureTestingModule({
      declarations: [ManageProcurementProjectComponent],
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
      providers: [
        {
          provide: ManageProcurementProjectService,
          useFactory: () =>
            MockService(ManageProcurementProjectService, {
              getProjectForm() {
                return formBuilder.group({
                  estimator: [],
                  projectManager: [],
                  internalProjectId: [],
                  accountProjectId: [],
                  erpJobCode: [],
                });
              },
            }),
        },
        provideZoneChangeDetection(),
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
    const getProjectFormSpy = jest.spyOn(mangeProcurementProjectService, 'getProjectForm');

    const fixture = TestBed.createComponent(ManageProcurementProjectComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectForm.controls.internalProjectId).toBeDefined();
    expect(getProjectFormSpy).toHaveBeenCalled();
  });
});
