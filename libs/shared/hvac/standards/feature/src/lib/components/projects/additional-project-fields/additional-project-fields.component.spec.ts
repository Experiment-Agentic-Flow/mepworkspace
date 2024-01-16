import { MockService } from 'ng-mocks';
import { TestBed } from '@angular/core/testing';

import { AdditionalProjectFieldsComponent } from './additional-project-fields.component';
import { AdditionalProjectFieldsService } from '../../../services/additional-project-fields.service';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

jest.mock('lodash/cloneDeep', () => {
  return {
    __esModule: true,
    default: jest.fn(() => {}),
    cloneDeep: jest.fn((options) => options),
  };
});

describe('AdditionalProjectFieldsComponent', () => {
  const translocoServiceStub: TranslocoService = <any>{
    translateObject() {
      return {};
    },
    translate(item) {
      return item;
    },
    getActiveLang() {
      return '';
    },
    config: {
      availableLangs: ['en-GB', 'en-US'],
      defaultLang: 'en-US',
      reRenderOnLangChange: false,
    },
    langChanges$: of(),
  };

  beforeEach(async () => {
    const formBuilder: FormBuilder = new FormBuilder();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        ReactiveFormsModule,
        FormsModule,
        AdditionalProjectFieldsComponent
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
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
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
