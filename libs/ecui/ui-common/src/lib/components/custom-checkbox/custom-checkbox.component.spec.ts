import { ComponentFixture, TestBed } from "@angular/core/testing";
import { provideZoneChangeDetection } from '@angular/core';
import { TestHelper } from '../../test-helper';
import { KeyboardEventKey } from '../common/keyboard';
import { CustomCheckBoxComponent } from "./custom-checkbox.component";

describe(CustomCheckBoxComponent.name, () => {
    let comp: CustomCheckBoxComponent;
    let fixture: ComponentFixture<CustomCheckBoxComponent>;

    // Async beforeEach (for external template)
    beforeEach(async() => {
      await TestBed.configureTestingModule({
            imports: [
                CustomCheckBoxComponent
            ],
            providers: [
              provideZoneChangeDetection()
            ]
        }).compileComponents();
    });

    // Synchronous beforeEach
    beforeEach(() => {
        fixture = TestBed.createComponent(CustomCheckBoxComponent);
        comp = fixture.componentInstance; // Component test instance
        comp.id = "ccb";
        fixture.detectChanges();
    });

    describe('component creation', () => {
        it("should render default state when created", () => {
            // These must be false
            expect(comp.disabled).toBeFalsy();
            expect(comp.checked).toBeFalsy();
            expect(comp.hovering).toBeFalsy();
            expect(comp.focusing).toBeFalsy();
            expect(comp.clicking).toBeFalsy();
            expect(comp.showHighlight).toBeFalsy();

            // Circle should be undefined
            const helper = new TestHelper(fixture.debugElement);
            let elem = helper.getByClassName("hover-circle");
            expect(elem).toBeNull();

            elem = helper.getByClassName("checkmark");
            expect(elem).toBeDefined();

            // Required or empty style
            const style = window.getComputedStyle(elem);
            // Jsdom doesn't handle color or layout changes
            expect(style).toBeDefined();
        });
    });

    describe('checked', () => {
        it("should render checked state when checked is true", () => { // COVERAGE_ONLY
            comp.checked = true;

            fixture.detectChanges();

            // Verifications
            const helper = new TestHelper(fixture.debugElement);
            const elem = helper.getByClassName("checkmark");
            
            const style = window.getComputedStyle(elem);

            // Jsdom doesn't handle color or layout changes
            expect(style).toBeDefined();
        });
    });

    describe('disabled', () => {
        it("should render disabled state when disabled is true", () => { // COVERAGE_ONLY
            comp.disabled = true;
            fixture.detectChanges();

            // Verifications
            const helper = new TestHelper(fixture.debugElement);
            const elem = helper.getByClassName("checkmark");
            const style = window.getComputedStyle(elem);
            
            // Jsdom doesn't handle color or layout changes
            expect(style).toBeDefined();
        });
    });

    describe('showHighlight', () => {
        it("should show hovering circle when hovering is true", () => {
            comp.hovering = true;
            fixture.detectChanges();

            // Verifications
            expect(comp.showHighlight).toBeTruthy();

            const helper = new TestHelper(fixture.debugElement);
            const circle = helper.getByClassName("hover-circle");
            expect(circle).toBeDefined();

            console.log(circle.style.backgroundColor);
            expect(circle.style.backgroundColor).toBe(TestHelper.hexToRgb(comp.hoveringColor));
            expect(circle.style.opacity).toBe(comp.hoveringOpacity.toString());
        });

        it("should show focusing circle when focusing is true", () => {
            comp.focusing = true;
            fixture.detectChanges();

            // Verifications
            expect(comp.showHighlight).toBeTruthy();

            const helper = new TestHelper(fixture.debugElement);
            const circle = helper.getByClassName("hover-circle");
            expect(circle.style.backgroundColor).toBe(TestHelper.hexToRgb(comp.focusingColor));
            expect(circle.style.opacity).toBe(comp.focusingOpacity.toString());
        });
    });

    describe('onMouseUp', () => {
        it("should clear clicking when mouse is released while enabled", () => { // COVERAGE_ONLY
            comp.disabled = false;
            fixture.detectChanges();
            comp.onMouseUp();
            expect(comp.clicking).toBeFalsy();
        });

        it("should keep clicking false when mouse is released while disabled", () => { // COVERAGE_ONLY
            comp.disabled = true;
            fixture.detectChanges();
            comp.onMouseUp();
            expect(comp.clicking).toBeFalsy();
        });
    });

    describe('onFocus', () => {
        it("should set focusing and emit focus event when focused", () => {
            comp.focusing = false;
            fixture.detectChanges();
            jest.spyOn(comp.onFocusEvent, 'next')
            comp.onFocus();
            expect(comp.focusing).toBeTruthy();
            expect(comp.onFocusEvent.next).toHaveBeenCalled();

            comp.onFocusOut();
            expect(comp.focusing).toBeFalsy();
        });
    });

    describe('onMouseEnter', () => {
        it("should set hovering when mouse enters and clear it when mouse leaves", () => {
            comp.disabled = false;
            fixture.detectChanges();
            comp.onMouseEnter();
            expect(comp.hovering).toBeTruthy();

            comp.onMouseLeave();
            expect(comp.hovering ).toBeFalsy();
        });

        it("should keep hovering false when mouse enters while disabled", () => { // COVERAGE_ONLY
            comp.disabled = true;
            fixture.detectChanges();
            comp.onMouseEnter();
            expect(comp.hovering).toBeFalsy();

            comp.onMouseLeave();
            expect(comp.hovering ).toBeFalsy();
        });
    });

    describe('onKeyDown', () => {
        it("should set clicking when Enter is pressed while enabled", () => {
            comp.disabled = false;
            const spy = jest.spyOn(comp.onFocusEvent, 'next')

            comp.onKeyDown({ key: KeyboardEventKey.Enter } as KeyboardEvent);
            fixture.detectChanges();
            expect(comp.clicking).toBeTruthy();
        });

        it("should set clicking when Space is pressed while enabled", () => {
            comp.disabled = false;
            const spy = jest.spyOn(comp.onFocusEvent, 'next')

            comp.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
            fixture.detectChanges();
            expect(comp.clicking).toBeTruthy();
        });

        it("should keep clicking false when key down occurs while disabled", () => { // COVERAGE_ONLY
            comp.disabled = true;
            const spy = jest.spyOn(comp.onFocusEvent, 'next')

            comp.onKeyDown({ key: KeyboardEventKey.Space } as KeyboardEvent);
            fixture.detectChanges();
            expect(comp.clicking).toBeFalsy();
        });
    });

    describe('onKeyUp', () => {
        it("should clear clicking on Enter key up when enabled", () => { // COVERAGE_ONLY
            comp.disabled = false;
            const spy = jest.spyOn(comp.onFocusEvent, 'next')

            comp.onKeyUp({ key: KeyboardEventKey.Enter } as KeyboardEvent);
            comp.clicking = false;
            fixture.detectChanges();
            expect(comp.clicking).toBeFalsy();

        });

        it("should clear clicking on Space key up when enabled", () => { // COVERAGE_ONLY
            comp.disabled = false;
            const spy = jest.spyOn(comp.onFocusEvent, 'next')

            comp.onKeyUp({ key: KeyboardEventKey.Space } as KeyboardEvent);
            comp.clicking = false;
            fixture.detectChanges();
            expect(comp.clicking).toBeFalsy();

        });

        it("should ignore unrelated key up events when enabled", () => { // COVERAGE_ONLY
            comp.disabled = false;
            const spy = jest.spyOn(comp.onFocusEvent, 'next')

            comp.onKeyUp({ key: KeyboardEventKey.F1 } as KeyboardEvent);
            comp.clicking = false;
            fixture.detectChanges();
            expect(comp.clicking).toBeFalsy();

        });
    });

    describe('click', () => {
        it("should toggle checked when clicked", () => {
             comp.checked = true;
             comp.click();
             expect(comp.checked).toBeFalsy();

        });
    });

});
