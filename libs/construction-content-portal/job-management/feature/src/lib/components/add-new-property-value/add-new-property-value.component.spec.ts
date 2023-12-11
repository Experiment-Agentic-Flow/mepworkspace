import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddNewPropertyValueComponent } from './add-new-property-value.component';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';

describe('AddNewPropertyValueComponent', () => {
  let component: AddNewPropertyValueComponent;
  let fixture: ComponentFixture<AddNewPropertyValueComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewPropertyDialog: () => {},
      handleAddNewPropertyValueDialog: () => {},
      isAddNewPropertyValueDialogVisible$: of({
        flag: true,
        propertyValueData: {
          id: 1,
          providedName: 'GTIN',
          mappedTo: '',
          mapStatus: '',
        },
      }),
    });

    const toastServiceStub = MockService(MepToastService, {
      success: () => {},
      error: () => {},
    });

    const translocoServiceStub: TranslocoService = <any>{
      translate(value: any) {
        return value;
      },
      getActiveLang() {
        return '';
      },
      config: {
        availableLangs: ['ro-ro'],
        defaultLang: 'ro-ro',
        reRenderOnLangChange: false,
      },
      langChanges$: of(),
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule
      ],
      declarations: [AddNewPropertyValueComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddNewPropertyValueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close add new property value dialog', () => {
    spyOn(component, 'onAddNewPropertyValueDialogClose').and.callThrough();
    component.onAddNewPropertyValueDialogClose();
    expect(component.onAddNewPropertyValueDialogClose).toHaveBeenCalled();
  });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        lookUpTable: 'Group 1',
        value: 'Header',
        expected: false,
      },
      {
        lookUpTable: '',
        value: '',
        expected: true,
      },
    ];

    cases.forEach((data) => {
      it('should disable/enable submit button', () => {
        component.lookUpTable = data.lookUpTable;
        component.value = data.value;
        spyOn(component, 'disabledSubmitButton').and.callThrough();
        const result = component.disabledSubmitButton();
        expect(result).toEqual(data.expected);
      });
    });
  });

  it('should close add new property dialog on submit', () => {
    spyOn(component, 'onSubmitNewPropertyValue').and.callThrough();
    component.onSubmitNewPropertyValue();
    expect(component.onSubmitNewPropertyValue).toHaveBeenCalled();
  });
});
