import { ComponentFixture, TestBed } from "@angular/core/testing";
import { SysQueAddNewSpecification } from "./sysque-add-new-specification.component";
import { AlertType } from "../../enums/alert-types";

describe('SysqueAddNewSpecificationComponent', () => {
    let component: SysQueAddNewSpecification;
    let fixture: ComponentFixture<SysQueAddNewSpecification>;
    
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [SysQueAddNewSpecification],
        }).compileComponents();

        fixture = TestBed.createComponent(SysQueAddNewSpecification);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should call the validateImportButton method', () => {
        jest.spyOn(component, 'validateAddButton');

        component.onUserInputChanged();
        
        expect(component.validateAddButton).toHaveBeenCalled();
    });

    it('should show the alert message when showAlert is called', () => {  
        component.showAlert('Alert Please select a valid Excel file', AlertType.Warning);

        expect(component.warningMessage).toBe('Alert Please select a valid Excel file');
        expect(component.height).toBe(component.alertHeight);
    });
    
    it('should hide the alert message when hideAlert is called', () => {  
        component.hideAlert();

        expect(component.warningMessage).toBe('');
        expect(component.height).toBe(component.nonAlertHeight);
    });
    
    it('should emit the close event and set the visible property to false', () => {
        jest.spyOn(component.close, 'emit');
        component.visible = true;

        component.closeWindow();
        
        expect(component.visible).toBe(false);
        expect(component.close.emit).toHaveBeenCalled();
    });
});