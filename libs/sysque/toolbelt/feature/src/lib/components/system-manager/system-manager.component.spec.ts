import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { SystemManagerComponent } from "./system-manager.component";
import { SYSTEM_MANAGER_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/system-manager-facade-interface";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";

describe('SystemManagerComponent', () => {
    let component: SystemManagerComponent;
    let fixture: ComponentFixture<SystemManagerComponent>;
    let systemManagerFacade: any;
  
    beforeEach((() => {
      const systemManagerFacadeMock = {
        showWindow: jest.fn(),
        
      };
  
      TestBed.configureTestingModule({
        declarations: [ SystemManagerComponent ],
        providers: [
          { provide: SYSTEM_MANAGER_FACADE_TOKEN, useValue: systemManagerFacadeMock }
        ]
      })
      .compileComponents();
  
      systemManagerFacade = TestBed.inject(SYSTEM_MANAGER_FACADE_TOKEN);
    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(SystemManagerComponent);
      component = fixture.componentInstance;
      fixture.detectChanges();
    });
  
    it('should create', () => {
      expect(component).toBeTruthy();
    });
  
    it('should have the correct initial properties', () => {
      expect(component.alertType).toBe(AlertType.Warning);
      expect(component.warningMessage).toBe('test message for add family information dialog');
    });
  
    it('should call showWindow on the facade when ngOnInit is called', () => {
      component.ngOnInit();
  
      expect(systemManagerFacade.showWindow).toHaveBeenCalled();
    });
  });