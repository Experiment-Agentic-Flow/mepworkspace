import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { TestHelper } from "../../../test/TestHelper"
import { SidePanelComponent } from '../../common/side-panel/side-panel.component';
import { By } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { HttpClientModule } from '@angular/common/http';
import { IconButtonComponent } from '../buttons/IconButtonComponent';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { Key } from '@grapecity/wijmo';

describe(SidePanelComponent.name, () => {
    let component: SidePanelComponent;
    let fixture: ComponentFixture<SidePanelComponent>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ SidePanelComponent,IconButtonComponent ],
            imports: [FormsModule,HttpClientModule,MatIconModule, TranslocoTestingModule, TranslocoLocaleModule.init()]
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
        helper.mustHaveIds(["panel", "content", "close"]);
    });

    it('should show', () => {
        component.show(false);
        fixture.detectChanges();

        expect(component.isVisible).toBe(true);

        let panel = fixture.debugElement.query(By.css('#panel'));
        expect(panel.classes['side-panel-show']).toBeTruthy();
        expect(panel.styles['display']).toBe('block');
        expect(panel.styles['width']).toBe('360px');
    });

    it('should hide', () => {
        component.isVisible = true;
        component.hide();

        expect(component.isVisible).toBe(false);

        fixture.detectChanges();
        
        let panel = fixture.debugElement.query(By.css('#panel'));
        expect(panel.classes['side-panel-show']).toBeFalsy();
        let styles = window.getComputedStyle(panel.nativeElement);
        expect(styles.width).toBe('0px');
    });

    xit('should support custom width', () => {
        let expected = 100;
        component.width = expected;
        fixture.detectChanges();        

        let content = fixture.debugElement.query(By.css('#content'));
        expect(content.styles.width).toBe(`${expected}px`);

        component.show();
        fixture.detectChanges();

        let panel = fixture.debugElement.query(By.css('#panel'));
        let panelStyles = window.getComputedStyle(panel.nativeElement);
        expect(panelStyles.width).toBe(`${expected}px`);
    });

    it('should support action on onTabKeyClose', () => {
        const spy = spyOn(component.close, 'emit');
        component.onTabKeyClose({ keyCode: Key.Space } as KeyboardEvent);
        expect(spy).toHaveBeenCalled();
    
      });

      it('should support action on onTabKeyClose1', () => {
        const spy = spyOn(component.close, 'emit')
    
        component.onTabKeyClose({ keyCode: Key.Enter } as KeyboardEvent);
        fixture.detectChanges();
        expect(spy).toHaveBeenCalled();
    
      });

      it('should support action on onTabKeyClose2', () => {
        const spy = spyOn(component.close, 'emit')
    
        component.onTabKeyClose({ keyCode: Key.F1 } as KeyboardEvent);
        fixture.detectChanges();
        expect(spy).not.toHaveBeenCalled();
    
      });

      it('on Tab by esc key should navigate back to libraries page', () => {
        const spy = spyOn(component.close, 'emit');
        component.onTabEsc(({ keyCode: escape } as unknown as number));
        fixture.detectChanges()
        expect(spy).not.toHaveBeenCalled();
      });

      it('should check row focusout', () => {
        component.focusOutHide = true;
        const spy = spyOn(component.close, 'emit');
        // sidePanel = spyOn(component.panel.nativeElement , 'contains')
        //sidePanel.and.returnValue(true)
        component.onFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(spy).toHaveBeenCalled();
    
       
      });
      it('should check row focusout1', () => {
        component.focusOutHide = false;
        const spy = spyOn(component.close, 'emit');
        // sidePanel = spyOn(component.panel.nativeElement , 'contains')
        //sidePanel.and.returnValue(true)
        component.onFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
        expect(spy).not.toHaveBeenCalled();
    
       
      });
});
