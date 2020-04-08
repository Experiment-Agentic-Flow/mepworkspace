import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";

import { TestHelper } from "../../../test/TestHelper"

import { Key } from '@grapecity/wijmo';
import { ErrorMessagesComponent } from './ErrorMessagesComponent';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { ErrorStringFromTemplate } from './ErrorStringFromTemplate';


xdescribe(ErrorStringFromTemplate.name, () => {
    let component: ErrorStringFromTemplate;
    let fixture: ComponentFixture<ErrorStringFromTemplate>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
          declarations: [
            ErrorStringFromTemplate
            ]
        })
        .compileComponents();
      }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ErrorStringFromTemplate);
        component = fixture.componentInstance;
       
        fixture.detectChanges();
      });

    it("should create", ()=>{
        expect(component).toBeDefined()
       
    });

    

    // Auto test will cover user interaction
});