import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';

import { AttributeValueMappingComponent } from './attribute-value-mapping.component';

describe('AttributeValueMappingComponent', () => {
  let component: AttributeValueMappingComponent;
  let fixture: ComponentFixture<AttributeValueMappingComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleConfirmationDialog: () => {},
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
      declarations: [ AttributeValueMappingComponent ],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttributeValueMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close attraibute value mapping dialog', () => {
    spyOn(component, 'onAttributeValueMappingDialogClose').and.callThrough();
    component.onAttributeValueMappingDialogClose();
    expect(component.onAttributeValueMappingDialogClose).toHaveBeenCalled();
  });

  it('should download the sample file', () => {
    spyOn(component, 'downloadSourceFile').and.callThrough();
    component.downloadSourceFile();
    expect(component.downloadSourceFile).toHaveBeenCalled();
  });

  it('should populate dropdown with correct values', () => {
    const fixture = TestBed.createComponent(AttributeValueMappingComponent);
    const component = fixture.componentInstance;
    const expectedValues =  component.filterOptions;
    const actualValues = [];
    const options = ['Show All', 'Mapped', 'Not Mapped'];
    for (let i = 0; i < options.length; i++) {
      actualValues.push(options[i]);
    }
    expect(actualValues).toEqual(expectedValues);
  });

  it('should assign the selected filtered value', () => {
    let event = {itemData: "Mapped"}
    spyOn(component, 'onItemClick').and.callThrough();
    component.onItemClick(event);
    expect(component.onItemClick).toHaveBeenCalled();
  });

});
