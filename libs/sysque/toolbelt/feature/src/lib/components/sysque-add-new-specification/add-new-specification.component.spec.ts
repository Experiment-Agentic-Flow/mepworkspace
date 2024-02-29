import { ComponentFixture, TestBed } from "@angular/core/testing";
import { AddNewSpecificationComponent } from "./add-new-specification.component";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";
import { ADD_NEW_SPECIFICATION_FACADE_TOKEN, IAddNewSpecificationFacade } from "../../../../../data-access/src/lib/domain/facades-models/add-new-specification-facade-interface";
import { of } from "rxjs";
import { GlobalConstants } from "../../constants/global-constants";

describe('SysqueAddNewSpecificationComponent', () => {
    let component: AddNewSpecificationComponent;
    let fixture: ComponentFixture<AddNewSpecificationComponent>;
    let facade: IAddNewSpecificationFacade;
    facade = {} as IAddNewSpecificationFacade;
    facade.closeWindow = jest.fn().mockReturnValue(of(true));
    facade.windowResize = jest.fn();
    facade.showWindow = jest.fn();
    
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [AddNewSpecificationComponent],
            providers: [
                { provide: ADD_NEW_SPECIFICATION_FACADE_TOKEN, useValue: facade }
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(AddNewSpecificationComponent);
        component = fixture.componentInstance;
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

    it('should call closeWindow on addNewSpecification', () => {
        const spy = jest.spyOn(component, 'closeWindow');

        component.addNewSpecification();
        
        expect(spy).toHaveBeenCalled();
      });
});