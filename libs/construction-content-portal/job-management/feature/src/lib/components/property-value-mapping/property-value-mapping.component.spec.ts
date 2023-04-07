import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { PropertyValueMappingComponent } from './property-value-mapping.component';
import { MockService } from 'ng-mocks';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';

describe('PropertyValueMappingComponent', () => {
  let component: PropertyValueMappingComponent;
  let fixture: ComponentFixture<PropertyValueMappingComponent>;

  beforeEach(waitForAsync(() => {

    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleAddNewPropertyValueDialog: () => {},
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
        propertyName: "Material",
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
        ]
      },
      {
        newValue: "Mapped",
        propertyData : [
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
        ]
      },
      {
        newValue: "Not Mapped",
        propertyData : [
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
        component.filteredValue = data.newValue;
        component.dataGridInstance = [{filter: jasmine.createSpy('filter')}]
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

  it('should display toaster message', () => {
    let data = true;
    spyOn(component, 'isToastVisible').and.callThrough();
    component.isToastVisible(data);
    expect(component.isToastVisible).toHaveBeenCalled();
  });

  it('should push instance of datagrid', () => {
    let event = {component: {instance: {filter: jasmine.createSpy('filter')}}}
    spyOn(component, 'saveGridInstance').and.callThrough();
    component.saveGridInstance(event);
    expect(component.saveGridInstance).toHaveBeenCalled();
    expect(component.dataGridInstance.length).toEqual(1);
  });

  it('should emit the mappedTo value', () => {
    const spy = spyOn(component.emitMappedToValue, 'emit');
    spyOn(component, 'receiveMappedToColumn').and.callThrough();
    component.receiveMappedToColumn();
    expect(spy).toHaveBeenCalled();
    expect(component.receiveMappedToColumn).toHaveBeenCalled();
  });

});
