import { ComponentFixture, TestBed } from "@angular/core/testing";
import { AddNewSpecificationComponent } from "./add-new-specification.component";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";
import { ADD_NEW_SPECIFICATION_FACADE_TOKEN, IAddNewSpecificationFacade } from "../../../../../data-access/src/lib/domain/facades-models/add-new-specification-facade-interface";
import { of } from "rxjs";
import { GlobalConstants } from "../../constants/global-constants";
import { AddProjectReturnCodes } from "../../models/add-project-return-codes";

describe('AddNewSpecificationComponent', () => {
    let component: AddNewSpecificationComponent;
    let fixture: ComponentFixture<AddNewSpecificationComponent>;
    let facade: IAddNewSpecificationFacade;
    facade = {} as IAddNewSpecificationFacade;
    facade.closeWindow = jest.fn().mockReturnValue(of(true));
    facade.windowResize = jest.fn();
    facade.showWindow = jest.fn();
    facade.addProject = jest.fn();
    
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [AddNewSpecificationComponent],
            providers: [
                { provide: ADD_NEW_SPECIFICATION_FACADE_TOKEN, useValue: facade }
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AddNewSpecificationComponent);
        component = fixture.componentInstance;
        jest.useFakeTimers();
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call showWindow on facade', () => {
        jest.spyOn(facade, 'showWindow');

        component.ngOnInit();

        expect(facade.showWindow).toHaveBeenCalled();
    });

    it('should call validateAddButton', () => {
        const validateAddButtonSpy = jest.spyOn(component, 'validateAddButton');

        component.onUserInputChanged();

        expect(validateAddButtonSpy).toHaveBeenCalled();
    });

    it('should call the validateImportButton method', () => {
        jest.spyOn(component, 'hideAlert');
        component.specificationName = '';

        component.validateAddButton();
        
        expect(component.hideAlert).toHaveBeenCalled();
    });
    
    it('should call the validateImportButton method', () => {
        jest.spyOn(component, 'showAlert');
        component.specificationName = '4';

        component.validateAddButton();
        
        expect(component.showAlert).toHaveBeenCalledWith(GlobalConstants.NameMustNotStartWithNumber, AlertType.Info);
    });

    it('should call the validateImportButton method', () => {
        jest.spyOn(component, 'hideAlert');
        component.specificationName = 'test';

        component.validateAddButton();
        
        expect(component.hideAlert).toHaveBeenCalled();
    });

    it('should show the alert message when showAlert is called', () => {  
        jest.spyOn(facade, 'windowResize');

        component.showAlert('Alert message', AlertType.Warning);

        expect(component.warningMessage).toBe('Alert message');
        expect(component.alertType).toBe(AlertType.Warning);
        expect(component.height).toBe(component.alertHeight);
    });
    
    it('should hide the alert message when hideAlert is called', () => {  
        jest.spyOn(facade, 'windowResize');

        component.hideAlert();

        expect(component.warningMessage).toBe('');
        expect(component.alertType).toBe('');
        expect(component.height).toBe(component.nonAlertHeight);
    });
    
    it('should emit the close event and set the visible property to false', () => {
        jest.spyOn(component.close, 'emit');
        jest.spyOn(facade, 'closeWindow');
        component.visible = true;

        component.closeWindow();
        
        expect(component.visible).toBeFalsy();
        expect(component.close.emit).toHaveBeenCalled();
        expect(facade.closeWindow).toHaveBeenCalled();
    });

    it('should call addNewProject for component title "Add Project" on addNewSpecification', () => {
        const spy = jest.spyOn(component, 'addNewProject');
        component.componentTitle = 'Add Project';
        component.specificationName = 'test';

        component.addNewSpecification();
        
        expect(spy).toHaveBeenCalled();
    });

    it('should call addProject and showAlert with project added succesfully on addNewProject', () => {
        const spy1 = jest.spyOn(facade, 'addProject').mockReturnValue(AddProjectReturnCodes.Success);
        const spy2 = jest.spyOn(component, 'showAlert');
        const spy3 = jest.spyOn(component, 'closeWindow');
        const spy4 = jest.spyOn(component, 'notifyForUpdateSystemList');
        component.specificationName = 'test';

        component.addNewProject();
        
        expect(spy1).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalledWith(GlobalConstants.PROJECT_ADDED_SUCCESSFULLY, AlertType.Success);
        expect(spy4).toHaveBeenCalled();
        expect(spy3).not.toHaveBeenCalled();
        jest.runAllTimers();
        expect(spy3).toHaveBeenCalled();
    });

    it('should call addProject and showAlert with project already exists on addNewProject', () => {
        const spy1 = jest.spyOn(facade, 'addProject').mockReturnValue(AddProjectReturnCodes.AlreadyExists);
        const spy2 = jest.spyOn(component, 'showAlert');
        component.specificationName = 'test';

        component.addNewProject();
        
        expect(spy1).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalledWith(GlobalConstants.PROJECT_ALREADY_EXISTS, AlertType.Warning);
    });

    it('should call addProject and showAlert with no internet on addNewProject', () => {
        const spy1 = jest.spyOn(facade, 'addProject').mockReturnValue(AddProjectReturnCodes.NoInternet);
        const spy2 = jest.spyOn(component, 'showAlert');
        component.specificationName = 'test';

        component.addNewProject();
        
        expect(spy1).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalledWith(GlobalConstants.NO_INTERNET, AlertType.Error);
    });

    it('should call addProject and showAlert with error on addNewProject', () => {
        const spy1 = jest.spyOn(facade, 'addProject').mockReturnValue(AddProjectReturnCodes.Error);
        const spy2 = jest.spyOn(component, 'showAlert');
        component.specificationName = 'test';

        component.addNewProject();
        
        expect(spy1).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalledWith(GlobalConstants.ERROR_OCCURED, AlertType.Error);
    });

    it('should call addProject and showAlert with service unavailable on addNewProject', () => {
        const spy1 = jest.spyOn(facade, 'addProject').mockReturnValue(AddProjectReturnCodes.ServiceUnavailable);
        const spy2 = jest.spyOn(component, 'showAlert');
        component.specificationName = 'test';

        component.addNewProject();
        
        expect(spy1).toHaveBeenCalled();
        expect(spy2).toHaveBeenCalledWith(GlobalConstants.SERVICE_UNAVAILABLE, AlertType.Warning);
    });

    it('should set PROJECT_CREATION_SUCCESS in localStorage if componentTitle is "Add Project"', () => {
        component.componentTitle = 'Add Project';
    
        component.notifyForUpdateSystemList();
    
        const projectCreationSuccessValue = localStorage.getItem(GlobalConstants.PROJECT_CREATION_SUCCESS);
    
        expect(projectCreationSuccessValue).toEqual('true');
      });
});