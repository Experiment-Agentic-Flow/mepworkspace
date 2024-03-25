/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { FieldFabFamilyInformation } from "./field-fab-family-information.component";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";

describe('AddFamilyInformationForImage', () => {
    let component: FieldFabFamilyInformation;
    let fixture: ComponentFixture<FieldFabFamilyInformation>;
    let addFamilyInformationForImageFacade: any;
  
    beforeEach((() => {
      const addFamilyInformationWithDiagramFacadeMock = {
        showWindow: jest.fn(),
        
      };
  
      TestBed.configureTestingModule({
        declarations: [ FieldFabFamilyInformation ],
        providers: [
          { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationWithDiagramFacadeMock }
        ]
      })
      .compileComponents();
  
      addFamilyInformationForImageFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(FieldFabFamilyInformation);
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