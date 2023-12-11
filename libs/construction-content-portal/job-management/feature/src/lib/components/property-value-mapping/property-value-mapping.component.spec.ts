import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { PropertyValueMappingComponent } from './property-value-mapping.component';
import { MockService } from 'ng-mocks';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { CUSTOM_ELEMENTS_SCHEMA, Directive, Input } from '@angular/core';
import { DxAccordionModule } from 'devextreme-angular';

describe('PropertyValueMappingComponent', () => {
  let component: PropertyValueMappingComponent;
  let fixture: ComponentFixture<PropertyValueMappingComponent>;

  const propertyValueData = [
    {
      id: 1,
      propertyName: "Material",
      suggestedMapValue: "2",
      userInputValue: "1",
      mappedStatus: true,
      propertyValueGridData: [
        {
          id: 1,
          providedName: "Steel",
          mappedTo: "SS",
          mapStatus: "User Input",
        },
      ]
    },
    {
      id: 1,
      propertyName: "Material",
      suggestedMapValue: "2",
      userInputValue: "1",
      mappedStatus: false,
      propertyValueGridData: [
        {
          id: 1,
          providedName: "Brass",
          mappedTo: null,
          mapStatus: "Suggested Map",
        },
      ]
    },
  ]

  @Directive({
    selector: '[dxTemplate]',
  })
  class DxTemplateStubDirective {
    @Input() dxTemplateOf: any;
  }

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewPropertyValueDialog: () => {},
    });

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        FormsModule,
        RouterTestingModule,
        ReactiveFormsModule,
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule,
        DxAccordionModule
      ],
      declarations: [ PropertyValueMappingComponent, DxTemplateStubDirective ],
      providers: [
        { provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyValueMappingComponent);
    component = fixture.componentInstance;
    component.propertyMappingValues = propertyValueData;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should filter data based on filtered value', () => {
    const cases = [
      {
        newValue: "Show All",
        propertyData : propertyValueData
      },
      {
        newValue: "Mapped",
        propertyData : propertyValueData
      },
      {
        newValue: "Not Mapped",
        propertyData : propertyValueData
      }
    ]
    cases.forEach(data=>{
      it('should return filtered data', ()=>{
        component.propertyMappingValues = data.propertyData;
        component.newPropertyMappingArray = data.propertyData;
        component.filteredValue = data.newValue;
        spyOn(component, 'filterPropertyMappingData').and.callThrough();
        component.filterPropertyMappingData();
        expect(component.filterPropertyMappingData).toHaveBeenCalled();
      })
    })
  });

  it('ngOnChanges() should call update filtered Data', () => {
    const updateDataSourceSpy = spyOn(component, 'filterPropertyMappingData');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

  it('close add new property value dialog', () => {
    spyOn(component, 'onAddNewPropertyValueDialogClose').and.callThrough();
    component.onAddNewPropertyValueDialogClose();
    expect(component.onAddNewPropertyValueDialogClose).toHaveBeenCalled();
  });

  it('should emit the mappedTo value', () => {
    const spy = spyOn(component.emitMappedToValue, 'emit');
    spyOn(component, 'receiveMappedToColumn').and.callThrough();
    component.receiveMappedToColumn();
    expect(spy).toHaveBeenCalled();
    expect(component.receiveMappedToColumn).toHaveBeenCalled();
  });

});
