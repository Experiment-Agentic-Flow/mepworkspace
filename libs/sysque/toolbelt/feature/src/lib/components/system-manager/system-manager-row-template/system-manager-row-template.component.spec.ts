import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { SystemManagerRowTemplateComponent } from "./system-manager-row-template.component";


describe('SystemManagerComponent', () => {
    let component: SystemManagerRowTemplateComponent;
    let fixture: ComponentFixture<SystemManagerRowTemplateComponent>;
    let systemManagerFacade: any;
  
    beforeEach((() => {
      const systemManagerFacadeMock = {
        showWindow: jest.fn(),
        
      };
  
      TestBed.configureTestingModule({
        declarations: [ SystemManagerRowTemplateComponent ]
      })
      .compileComponents();

    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(SystemManagerRowTemplateComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  
  
  });