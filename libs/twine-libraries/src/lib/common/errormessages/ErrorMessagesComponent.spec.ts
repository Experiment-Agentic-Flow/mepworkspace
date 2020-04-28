import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from "@angular/router/testing"
import { FormsModule } from '@angular/forms';
import { MatIconModule } from "@angular/material/icon";

import { TestHelper } from "../../../test/TestHelper"

import { Key } from '@grapecity/wijmo';
import { ErrorMessagesComponent } from './ErrorMessagesComponent';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe(ErrorMessagesComponent.name, () => {
    let component: ErrorMessagesComponent;
    let fixture: ComponentFixture<ErrorMessagesComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [MatIconModule, RouterTestingModule, FormsModule, TranslocoTestingModule, TranslocoLocaleModule.init()],
          declarations: [
               ErrorMessagesComponent
            ]
        })
        .compileComponents();
      }));

    beforeEach(() => {
        fixture = TestBed.createComponent(ErrorMessagesComponent);
        component = fixture.componentInstance;
       
        fixture.detectChanges();
      });

    it("should create", ()=>{
        expect(component).toBeDefined()
       
    });

    

    // Auto test will cover user interaction
});