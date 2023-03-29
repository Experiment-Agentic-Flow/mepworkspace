import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { AddNewPropertyValueComponent } from './add-new-property-value.component';

describe('AddNewPropertyValueComponent', () => {
  let component: AddNewPropertyValueComponent;
  let fixture: ComponentFixture<AddNewPropertyValueComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewPropertyDialog: () => {},
      handleAddNewPropertyValueDialog: () => {},
      isAddNewPropertyValueDialogVisible$: of({
        flag: true,
        propertyValueData: {
          id: 1,
          providedName: 'GTIN',
          mappedTo: "",
          mapStatus: ""
        }
      })
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [ AddNewPropertyValueComponent ],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewPropertyValueComponent);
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

  it('should close add new property value dialog', () => {
    spyOn(component, 'onAddNewPropertyValueDialogClose').and.callThrough();
    component.onAddNewPropertyValueDialogClose();
    expect(component.onAddNewPropertyValueDialogClose).toHaveBeenCalled();
  });

  describe('submit button behaviour', () => {
    const cases: any = [
      {
        lookUpTable: "Group 1",
        value: "Header",
        expected: false
      },
      {
        lookUpTable: "",
        value: "",
        expected: true
      }
    ]

    cases.forEach(data => {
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
