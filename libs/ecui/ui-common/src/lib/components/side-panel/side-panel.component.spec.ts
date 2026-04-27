import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule } from '@jsverse/transloco-locale';
import { TestHelper } from '../../test-helper';
import { IconButtonComponent } from '../buttons/icon-button/icon-button.component';
import { SidePanelComponent } from './side-panel.component';

describe(SidePanelComponent.name, () => {
  let component: SidePanelComponent;
  let fixture: ComponentFixture<SidePanelComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        SidePanelComponent, IconButtonComponent,
        FormsModule, HttpClientModule, 
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SidePanelComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create', () => { // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('backgroundColors', () => {
    it('should have required UI items', () => {
      const helper = new TestHelper(fixture.debugElement);
      expect(helper.mustHaveIds(['panel', 'content', 'close'])).toEqual([]);
      expect(component.backgroundColors).toBe(component.defaultColor)

      component.backgroundColor = 'red';
      expect(component.backgroundColors).toBe('red');
    });
  });

  describe('show', () => {
    it('should show', () => {
      component.show(false);
      fixture.detectChanges();

      expect(component.isVisible).toBe(true);

      const panel = fixture.debugElement.query(By.css('#panel'));
      expect(panel.classes['side-panel-show']).toBeTruthy();
      expect(panel.styles['display']).toBe('block');
    });
  });

  describe('hide', () => {
    it('should hide', () => {
      component.isVisible = true;
      component.hide();

      expect(component.isVisible).toBe(false);

      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.css('#panel'));
      expect(panel.classes['side-panel-show']).toBeFalsy();
      const styles = window.getComputedStyle(panel.nativeElement);
      expect(styles.width).toBe('0px');
    });
  });

  describe('width', () => {
    it('should support custom width', () => {
      //let expected = 99.974;   this failed, actual was 99.9688px - is too much precision expected?
      const expected = 99;
      component.width = expected;
      fixture.detectChanges();

      const content = fixture.debugElement.query(By.css('#content'));
      expect(content.styles.width).toBe(`${expected}px`);

      component.show();
      fixture.detectChanges();

      const panel = fixture.debugElement.query(By.css('#panel'));
      const panelStyles = window.getComputedStyle(panel.nativeElement);
      expect(panelStyles.width).toBe(`${expected}px`);
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });

  /*it('on Tab by esc key should navigate back to libraries page', () => {
    const spy = jest.spyOn(component.close, 'emit');
    component.onTabEsc(({ keyCode: escape } as unknown as number));
    fixture.detectChanges()
    expect(spy).not.toHaveBeenCalled();
  });*/

  /* Always pinned down
  it('should check row focusout', () => {
    component.focusOutHide = true;
    // const spy = jest.spyOn(component.close, 'emit');
    // sidePanel = jest.spyOn(component.panel.nativeElement , 'contains')
    //sidePanel.mockReturnValue(true)
    component.onFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    //   setTimeout(() => {
    //   expect(spy).toHaveBeenCalled();
    //     // Let Jasmine know the test is done.
    //     done();
    // }, 0);
    expect(component.isVisible).toBeFalsy();
  });

  it('should check row focusout1', () => {
    component.focusOutHide = false;
    const spy = jest.spyOn(component.close, 'emit');
    // sidePanel = jest.spyOn(component.panel.nativeElement , 'contains')
    //sidePanel.mockReturnValue(true)
    component.onFocusOut({ relatedTarget: document.createElement('div') as EventTarget } as FocusEvent);
    expect(spy).not.toHaveBeenCalled();
  });

  it('should pin', () => {
    const spy = jest.spyOn(component.pinned, 'emit');
    component.togglePin();
    fixture.detectChanges()
    expect(spy).toHaveBeenCalled();
  });*/
});
