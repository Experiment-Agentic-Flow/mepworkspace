import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { SystemManagerRowTemplateComponent } from "./system-manager-row-template.component";
import { SystemManagerRowVm } from "../../../models/system-manager-row-vm";


describe('SystemManagerRowComponent', () => {
    let component: SystemManagerRowTemplateComponent;
    let fixture: ComponentFixture<SystemManagerRowTemplateComponent>;
  
    beforeEach((() => {
    
      TestBed.configureTestingModule({
        declarations: [ SystemManagerRowTemplateComponent ]
      })
      .compileComponents();

    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(SystemManagerRowTemplateComponent);
      component = fixture.componentInstance;
      component.rowVm = new SystemManagerRowVm();
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should have rowVm defined', () => {
      expect(component.rowVm).toBeDefined();
    });
  
    it('should have rowVm of type SystemManagerRowVm', () => {
      expect(component.rowVm instanceof SystemManagerRowVm).toBe(true);
    });
  
    it('should handle switchClick correctly', () => {
      const spy = jest.spyOn(console, 'log');
      component.switchClick({});
      expect(spy).toHaveBeenCalled();
    });
  
  
  });