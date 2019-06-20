import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { TestHelper } from "../../../test/TestHelper"
import * as fc from "./filter-conditions"
import { FilterConditionComponent } from "./filter-condition-component"

describe(FilterConditionComponent.name, () => {
    let component: FilterConditionComponent;
    let fixture: ComponentFixture<FilterConditionComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
          imports: [FormsModule],
          declarations: [
            FilterConditionComponent
          ]
        })
        .compileComponents();
      }));

    beforeEach(() => {
        fixture = TestBed.createComponent(FilterConditionComponent);
        component = fixture.componentInstance;
        // Let each case to detect changes since some need more set up
      });

    it("should create", ()=>{
        component.condition = new fc.NoneCondition();
        fixture.detectChanges();
        expect(component).toBeDefined();
    });

    it("should work with IsBetween", ()=>{
        component.condition = new fc.IsBetweenCondition();
        component.condition.input1 = 0;
        component.condition.input2 = 2;

        fixture.detectChanges();
        expect(component).toBeDefined();

        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["input1", "and", "input2"]);
    });
});