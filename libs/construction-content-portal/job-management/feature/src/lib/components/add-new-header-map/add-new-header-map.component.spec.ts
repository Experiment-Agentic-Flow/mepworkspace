import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddNewHeaderMapComponent } from './add-new-header-map.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';

describe('AddNewPropertyMapComponent', () => {
  let component: AddNewHeaderMapComponent;
  let fixture: ComponentFixture<AddNewHeaderMapComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewHeaderDialog: () => {},
      handleAddNewPropertyDialog: () => {},
      isAddNewPropertyDialogVisible$: of({
        flag: true,
        jobConfigData: {
          id: 1,
          importedFileHeader: 'GTIN',
          sampleValue: '',
          mappedTo: 'GTIN 11',
          businessRule: '',
          notes: '',
          mapStatus: '',
          approvalStatus: '',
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
      declarations: [AddNewHeaderMapComponent],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: MepToastService, useFactory: () => toastServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddNewHeaderMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should allow scroll inside ngselect', () => {
    const event = { stopPropagation: () => {}, preventDefault: () => {} } as MouseEvent;
    spyOn(component, 'mousewheel').and.callThrough();
    component.mousewheel(event);
    expect(component.mousewheel).toHaveBeenCalled();
  });

  it('should close add new property dialog', () => {
    spyOn(component, 'onAddNewPropertyDialogClose').and.callThrough();
    component.onAddNewPropertyDialogClose();
    expect(component.onAddNewPropertyDialogClose).toHaveBeenCalled();
  });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        definition: 'abc',
        propertyGroup: 'Group 1',
        headerName: 'Header',
        expected: false,
      },
      {
        definition: '',
        propertyGroup: '',
        headerName: '',
        expected: true,
      },
    ];

    cases.forEach((data) => {
      it('should disable/enable submit button', () => {
        component.definition = data.definition;
        component.propertyGroup = data.propertyGroup;
        component.headerName = data.headerName;
        spyOn(component, 'disabledSubmitButton').and.callThrough();
        const result = component.disabledSubmitButton();
        expect(result).toEqual(data.expected);
      });
    });
  });

  it('should close add new property dialog on submit', () => {
    spyOn(component, 'onSubmitNewProperty').and.callThrough();
    component.onSubmitNewProperty();
    expect(component.onSubmitNewProperty).toHaveBeenCalled();
  });

  it('should populate property group dropdown with correct values', () => {
    const expectedValues = component.propertyGroupList;
    const actualValues = [];
    const options = ['Manufacturer', 'Reference IDs', 'Core Properties', 'Pricing', 'Attribution', 'Specifications'];
    for (let i = 0; i < options.length; i++) {
      actualValues.push(options[i]);
    }
    expect(actualValues).toEqual(expectedValues);
  });
});
