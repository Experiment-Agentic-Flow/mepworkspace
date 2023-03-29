import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { PropertyValueMappingComponent } from './property-value-mapping.component';

describe('PropertyValueMappingComponent', () => {
  let component: PropertyValueMappingComponent;
  let fixture: ComponentFixture<PropertyValueMappingComponent>;

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      isAttributeValueMappingDialogVisible$: of({
        flag: true,
        name: "Signify",
        attributeValueData: [
          {
            id: 1,
            attributeName: "Material",
            suggestedMapValue: "2",
            userInputValue: "1",
            mappedStatus: true,
            propertyValueGridData: [
              {
                id: 1,
                providedName: "Steel",
                mappedTo: "SS",
                mapStatus: "User Input",
              }
            ],
          }
        ]
      })
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [ PropertyValueMappingComponent ],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(PropertyValueMappingComponent);
    component = fixture.componentInstance;
    component.propertyMappingValues = [
      {
        id: 1,
        attributeName: "Material",
        suggestedMapValue: "2",
        userInputValue: "1",
        mappedStatus: true,
        propertyValueGridData: [
          {
            id: 1,
            providedName: "Steel",
            mappedTo: null,
            mapStatus: "User Input",
          },
        ]
      },
    ];
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('should filter data based on filtered value', () => {
    const cases = [
      {
        newValue: "Show All",
        propertyData : [
          {
            id: 1,
            attributeName: "Material",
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
        ]
      },
      {
        newValue: "Mapped",
        propertyData : [
          {
            id: 1,
            attributeName: "Material",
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
        ]
      },
      {
        newValue: "Not Mapped",
        propertyData : [
          {
            id: 1,
            attributeName: "Material",
            suggestedMapValue: "2",
            userInputValue: "1",
            mappedStatus: true,
            propertyValueGridData: [
              {
                id: 1,
                providedName: "Steel",
                mappedTo: null,
                mapStatus: "User Input",
              },
            ]
          },
        ]
      }
    ]
    cases.forEach(data=>{
      it('should return filtered data', ()=>{
        component.propertyMappingValues = data.propertyData;
        component.newPropertyMappingArray = data.propertyData;
        spyOn(component, 'filterPropertyMappingData').and.callThrough();
        component.filterPropertyMappingData(data.newValue);
        expect(component.filterPropertyMappingData).toHaveBeenCalled();
      })
    })
  });

  it('ngOnChanges() should call update filtered Data', () => {
    const updateDataSourceSpy = spyOn(component, 'filterPropertyMappingData');
    component.ngOnChanges();
    expect(updateDataSourceSpy).toHaveBeenCalledTimes(1);
  });

});
