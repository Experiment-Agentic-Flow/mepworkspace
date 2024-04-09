/*!
 * Copyright (c) Trimble Inc. All rights reserved
 */

import { ComponentFixture, TestBed, } from "@angular/core/testing";
import { CableTrayFamilyInformation } from "./cable-tray-family-information.component";
import { ADD_FAMILY_INFORMATION_FACADE_TOKEN } from "../../../../../../data-access/src/lib/domain/facades-models/add-family-information-facade-interface";
import { AlertType } from "../../../../../../../shared/ui/src/lib/enums/alert-types";

describe('AddFamilyInformation', () => {
    let component: CableTrayFamilyInformation;
    let fixture: ComponentFixture<CableTrayFamilyInformation>;
    let addFamilyInformationFacade: any;
  
    beforeEach((() => {
      const addFamilyInformationFacadeMock = {
        showWindow: jest.fn(),
        convertCableTrayStringToSysqueSizeRangeVM: jest.fn(),
        convertCableTraySysqueSizeRangeVMToString: jest.fn()
      };
  
      TestBed.configureTestingModule({
        declarations: [ CableTrayFamilyInformation ],
        providers: [
          { provide: ADD_FAMILY_INFORMATION_FACADE_TOKEN, useValue: addFamilyInformationFacadeMock }
        ]
      })
      .compileComponents();
  
      addFamilyInformationFacade = TestBed.inject(ADD_FAMILY_INFORMATION_FACADE_TOKEN);
    }));
  
    beforeEach(() => {
      fixture = TestBed.createComponent(CableTrayFamilyInformation);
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
  
      expect(addFamilyInformationFacade.showWindow).toHaveBeenCalled();
    });
  });