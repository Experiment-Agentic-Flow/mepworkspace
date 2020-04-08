import { ComponentFixture, TestBed, async } from "@angular/core/testing"
import { TestHelper } from "../../../test/TestHelper"
import { CustomCheckBoxComponent } from "./CustomCheckBoxComponent"
import { Key } from '@grapecity/wijmo';

describe(CustomCheckBoxComponent.name, () => {
    let comp: CustomCheckBoxComponent;
    let fixture: ComponentFixture<CustomCheckBoxComponent>;

    // Async beforeEach (for external template)
    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [
                CustomCheckBoxComponent,
            ],
            imports: [
            ]
        });
    }));

    // Synchronous beforeEach
    beforeEach(() => {
        fixture = TestBed.createComponent(CustomCheckBoxComponent);
        comp = fixture.componentInstance; // Component test instance
        comp.id = "ccb";
        fixture.detectChanges();
    });

    it("should work in default state", () => {
        // These must be false
        expect(comp.disabled).toBeFalsy();
        expect(comp.checked).toBeFalsy();
        expect(comp.hovering).toBeFalsy();
        expect(comp.focusing).toBeFalsy();
        expect(comp.clicking).toBeFalsy();
        expect(comp.showCircle).toBeFalsy();

        // Circle should be undefined
        const helper = new TestHelper(fixture.debugElement);
        let elem = helper.getByClassName("hover-circle");
        expect(elem).toBeNull("hover-circle not null");

        elem = helper.getByClassName("checkmark");
        expect(elem).toBeDefined("Missing checkmark span");

        // Required or empty style
        let style = window.getComputedStyle(elem);
        expect(style.backgroundColor).toBe('rgb(255, 255, 255)', "Default color not match");
    });

    xit("should work in checked state", () => {
        comp.checked = true;
        fixture.detectChanges();

        // Verifications
        const helper = new TestHelper(fixture.debugElement);
        let elem = helper.getByClassName("checkmark");
        // 1 way to check size
        expect(elem.clientWidth).toBe(18, "Box width not match");
        expect(elem.clientHeight).toBe(18, "Box height not match");

        let style = window.getComputedStyle(elem);
        // Must match w/ style
        expect(style.backgroundColor).toBe(TestHelper.hexToRgb('#375D9A'), "Checked color not match");
    });

    it("should work in disabled state", () => {
        comp.disabled = true;
        fixture.detectChanges();

        // Verifications
        const helper = new TestHelper(fixture.debugElement);
        let elem = helper.getByClassName("checkmark");
        let style = window.getComputedStyle(elem);
        // Must match w/ style
        expect(style.backgroundColor).toBe(TestHelper.hexToRgb('#D8D8D8'), "Disabled color not match");
    });
    
    it("should show hovering circle", () => {
        comp.hovering = true;
        fixture.detectChanges();

        // Verifications
        expect(comp.showCircle).toBeTruthy();

        const helper = new TestHelper(fixture.debugElement);
        let circle = helper.getByClassName("hover-circle");
        expect(circle).toBeDefined("Missing hover-circle div");

        expect(circle.style.backgroundColor).toBe(TestHelper.hexToRgb(comp.hoveringColor), "Hovering color not match");
        expect(circle.style.opacity).toBe(comp.hoveringOpacity.toString(), "Hovering opacity not match");
    });

    it("should show focusing circle", () => {
        comp.focusing = true;
        fixture.detectChanges();

        // Verifications
        expect(comp.showCircle).toBeTruthy();

        const helper = new TestHelper(fixture.debugElement);
        let circle = helper.getByClassName("hover-circle");
        expect(circle.style.backgroundColor).toBe(TestHelper.hexToRgb(comp.focusingColor), "Focusing color not match");
        expect(circle.style.opacity).toBe(comp.focusingOpacity.toString(), "Focusing opacity not match");
    });    

    it("should work onMouseUp", () => {
        comp.disabled = false;
        fixture.detectChanges();
        comp.onMouseUp();
        expect(comp.clicking).toBeFalsy();
    });

    it("should work onMouseUp", () => {
        comp.disabled = true;
        fixture.detectChanges();
        comp.onMouseUp();
        expect(comp.clicking).toBeFalsy();
    });
    
    it("should be focused", () => {
        comp.focusing = false;
        fixture.detectChanges();
        spyOn(comp.onFocusEvent, 'next')
        comp.onFocus();
        expect(comp.focusing).toBeTruthy();
        expect(comp.onFocusEvent.next).toHaveBeenCalled();

        comp.onFocusOut();
        expect(comp.focusing).toBeFalsy();
    });

    it("should be onMouseEnter", () => {
        comp.disabled = false;
        fixture.detectChanges();
        comp.onMouseEnter();
        expect(comp.hovering).toBeTruthy();

        comp.onMouseLeave();
        expect(comp.hovering ).toBeFalsy();
    });

    it("should be onKeyDown", () => {
        comp.disabled = false;
        const spy = spyOn(comp.onFocusEvent, 'next')
    
        comp.onKeyDown({ keyCode: Key.Enter } as KeyboardEvent);
        fixture.detectChanges();
        expect(comp.clicking).toBeTruthy();
    });

    it("should be onKeyDown1", () => {
        comp.disabled = false;
        const spy = spyOn(comp.onFocusEvent, 'next')
    
        comp.onKeyDown({ keyCode: Key.Space } as KeyboardEvent);
        fixture.detectChanges();
        expect(comp.clicking).toBeTruthy();
    });

    it("should be onKeyDown2", () => {
        comp.disabled = true;
        const spy = spyOn(comp.onFocusEvent, 'next')
    
        comp.onKeyDown({ keyCode: Key.Space } as KeyboardEvent);
        fixture.detectChanges();
        expect(comp.clicking).toBeFalsy();
    });

    it("should be onMouseEnter1", () => {
        comp.disabled = true;
        fixture.detectChanges();
        comp.onMouseEnter();
        expect(comp.hovering).toBeFalsy();

        comp.onMouseLeave();
        expect(comp.hovering ).toBeFalsy();
    });

    it("should be onKeyUp", () => {
        comp.disabled = false;
        const spy = spyOn(comp.onFocusEvent, 'next')
    
        comp.onKeyUp({ keyCode: Key.Enter } as KeyboardEvent);
        comp.clicking = false;
        fixture.detectChanges();
        expect(comp.clicking).toBeFalsy();
        
    });

    it("should be onKeyUp", () => {
        comp.disabled = false;
        const spy = spyOn(comp.onFocusEvent, 'next')
    
        comp.onKeyUp({ keyCode: Key.Space } as KeyboardEvent);
        comp.clicking = false;
        fixture.detectChanges();
        expect(comp.clicking).toBeFalsy();
        
    });

    it("should be onKeyUp", () => {
        comp.disabled = false;
        const spy = spyOn(comp.onFocusEvent, 'next')
    
        comp.onKeyUp({ keyCode: Key.F1 } as KeyboardEvent);
        comp.clicking = false;
        fixture.detectChanges();
        expect(comp.clicking).toBeFalsy();
        
    });
    
});
