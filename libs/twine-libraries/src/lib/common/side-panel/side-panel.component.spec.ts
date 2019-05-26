import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TestHelper } from "../../../test/TestHelper"
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { By } from '@angular/platform-browser';

describe(SidePanelComponent.name, () => {
    let component: SidePanelComponent;
    let fixture: ComponentFixture<SidePanelComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ SidePanelComponent ]
        })
        .compileComponents();
    }));

    beforeEach(() => {
        fixture = TestBed.createComponent(SidePanelComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should have required UI items', () => {
        const helper = new TestHelper(fixture.debugElement);
        helper.mustHaveIds(["panel", "content"]);
    });

    it('should show', () => {
        component.isVisible = false;
        component.show();

        fixture.debugElement.nativeElement

        expect(component.isVisible).toBe(true);

        fixture.detectChanges();

        let content = fixture.debugElement.query(By.css('#content'));
        expect(content.classes['side-panel-show']).toBeTruthy();
        let styles = window.getComputedStyle(content.nativeElement);
        expect(styles.right).toBe('0px');
    });

    it('should hide', () => {
        component.isVisible = true;
        component.hide();

        expect(component.isVisible).toBe(false);

        fixture.detectChanges();
        
        let content = fixture.debugElement.query(By.css('#content'));
        expect(content.classes['side-panel-show']).toBeFalsy();
        let styles = window.getComputedStyle(content.nativeElement);
        expect(styles.right).toBe('-360px');
    });

    it('should align left by default', () => {
        let panel = fixture.debugElement.query(By.css('#panel'));
        expect(panel.classes['side-panel-left']).toBeTruthy();
        let panelStyles = window.getComputedStyle(panel.nativeElement);
        expect(panelStyles.left).toBe('0px');
        expect(panelStyles.right).toBe('auto');
    });

    it('should align right when alignRight == true', () => {
        component.alignRight = true;
        fixture.detectChanges();
        let panel = fixture.debugElement.query(By.css('#panel'));
        expect(panel.classes['side-panel-right']).toBeTruthy();
        let panelStyles = window.getComputedStyle(panel.nativeElement);
        expect(panelStyles.right).toBe('0px');
        expect(panelStyles.left).toBe('auto');
    });

    it('should support custom width', () => {
        let expected = 100;
        component.width = expected;
        fixture.detectChanges();

        let panel = fixture.debugElement.query(By.css('#panel'));
        let panelStyles = window.getComputedStyle(panel.nativeElement);
        expect(panelStyles.width).toBe(`${expected}px`);

        let content = fixture.debugElement.query(By.css('#content'));
        let contentStyles = window.getComputedStyle(content.nativeElement);
        expect(contentStyles.right).toBe(`-${expected}px`);
    });
});
