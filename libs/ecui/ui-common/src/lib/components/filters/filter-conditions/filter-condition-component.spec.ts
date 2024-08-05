import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TestHelper } from "libs/ecui/utils-common/src/lib/test/test-helper";
//import * as fc from "./filter-conditions"
import { BetweenCondition, NoneCondition } from '@hcworkspace/ecui/ui-common';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { FilterConditionComponent } from "./filter-condition-component";

describe(FilterConditionComponent.name, () => {
    let component: FilterConditionComponent;
    let fixture: ComponentFixture<FilterConditionComponent>;

    beforeEach(async() => {
      await TestBed.configureTestingModule({
          imports: [FormsModule, 
            TranslocoTestingModule.forRoot({
              langs: { en: {} },
              translocoConfig: {
                availableLangs: ['en'],
                 defaultLang: 'en',
              }
            }),
            TranslocoLocaleModule
          ],
          declarations: [
            FilterConditionComponent
          ]
        })
        .compileComponents();
      });

    beforeEach(() => {
        fixture = TestBed.createComponent(FilterConditionComponent);
        component = fixture.componentInstance;
        component.id = 'fc';
        // Let each case to detect changes since some need more set up
      });

    it("should create", ()=>{
        component.condition = new NoneCondition();
        fixture.detectChanges();
        expect(component).toBeDefined();
    });

    it("should work with IsBetween", ()=>{
        component.condition = new BetweenCondition();
        component.condition.input1 = 0;
        component.condition.input2 = 2;

        fixture.detectChanges();
        expect(component).toBeDefined();

        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["fc-input1", "and", "fc-input2"]);
    });
});
