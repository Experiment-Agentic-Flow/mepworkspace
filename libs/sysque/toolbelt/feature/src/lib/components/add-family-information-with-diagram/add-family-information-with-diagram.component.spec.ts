import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { AddFamilyInformationWithDiagram } from "./add-family-information-with-diagram.component";
import { AlertType } from "../../../../../../shared/ui/src/lib/enums/alert-types";
import { ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN } from "../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-with-diagram-interface";

describe('AddFamilyInformationForImage', () => {
    let component: AddFamilyInformationWithDiagram;
    let fixture: ComponentFixture<AddFamilyInformationWithDiagram>;
    let addFamilyInformationForImageFacade: any;
  
    beforeEach((() => {
      const addFamilyInformationWithDiagramFacadeMock = {
        showWindow: jest.fn(),
        
      };
  
      TestBed.configureTestingModule({
        declarations: [ AddFamilyInformationWithDiagram ],
        providers: [
          { provide: ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN, useValue: addFamilyInformationWithDiagramFacadeMock }
        ]
      })
      .compileComponents();
  
      addFamilyInformationForImageFacade = TestBed.inject(ADD_FAMILY_INFORMATION_WITH_DIAGRAM_FACADE_TOKEN);
    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(AddFamilyInformationWithDiagram);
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
  
      expect(addFamilyInformationForImageFacade.showWindow).toHaveBeenCalled();
    });
  });