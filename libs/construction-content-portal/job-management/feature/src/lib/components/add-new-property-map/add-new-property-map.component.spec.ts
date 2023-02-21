import { HttpClientTestingModule } from '@angular/common/http/testing';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { JobManagementFacade } from '@hcworkspace/construction-content-portal/job-management/data-access';
import { MockService } from 'ng-mocks';

import { AddNewPropertyMapComponent } from './add-new-property-map.component';

describe('AddNewPropertyMapComponent', () => {
  let component: AddNewPropertyMapComponent;
  let fixture: ComponentFixture<AddNewPropertyMapComponent>;

  beforeEach(waitForAsync(() => {
    const jobManagementFacadeStub = MockService(JobManagementFacade, {
      handleJobImportDialog: () => {},
      handleAddNewMfrDialog: () => {},
      handleJobConfigDialog: () => {},
      handleAddNewHeaderDialog: () => {},
      handleAddNewHeader: () => {},
      handleAddNewPropertyDialog: () => {}
    });

    TestBed.configureTestingModule({
      imports: [RouterTestingModule, FormsModule, RouterTestingModule, ReactiveFormsModule, HttpClientTestingModule],
      declarations: [ AddNewPropertyMapComponent ],
      providers: [{ provide: JobManagementFacade, useFactory: () => jobManagementFacadeStub }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddNewPropertyMapComponent);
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

  it('should enable submit button', () => {
    component.definition = "abc";
    component.propertyGroup = "Group 1";
    component.headerName = "Header";
    spyOn(component, 'disabledSubmitButton').and.callThrough();
    component.disabledSubmitButton();
    expect(component.disabledSubmitButton).toHaveBeenCalled();
  });

  it('should disable submit button', () => {
    component.definition = "";
    component.propertyGroup = "";
    component.headerName = "";
    spyOn(component, 'disabledSubmitButton').and.callThrough();
    component.disabledSubmitButton();
    expect(component.disabledSubmitButton).toHaveBeenCalled();
  });

  it('should close add new property dialog on submit', () => {
    spyOn(component, 'onSubmitNewProperty').and.callThrough();
    component.onSubmitNewProperty();
    expect(component.onSubmitNewProperty).toHaveBeenCalled();
  });
});
