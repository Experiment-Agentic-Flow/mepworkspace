// This is a secondary spec file for demo; see primary one for comments
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { AlternateComponent } from './alternate.component';
import { alterCompBeforeEachAsync } from './alternate.component.spec';

describe(AlternateComponent.name + ' part 2', () => {
    let component: AlternateComponent;
    let fixture: ComponentFixture<AlternateComponent>;

    beforeEach(async() => {
        await alterCompBeforeEachAsync();
    });

    beforeEach(() => {
        fixture = TestBed.createComponent(AlternateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    // Now some test cases can be here
    it("should create new", () => {
        component.addMenuItems[0].action();
        const spy = spyOn(component.createPanelView, "emit");
        component.addMenuItems[1].action();
        expect(spy).toHaveBeenCalled();
    })
})