import { BusyDirective } from './busy.directive';
import { Component } from '@angular/core';
import { async, TestBed, ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

@Component({
  template: `<input type="text" [mepBusy]="busy" [mepBusySize]="size" [mepBusyPosition]="position">`
})
class TestBusyComponent {
  busy = false;
  size = 'small';
  position = 'centre';
}

describe('BusyDirective', () => {
  let component: TestBusyComponent;
  let fixture: ComponentFixture<TestBusyComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [TestBusyComponent, BusyDirective]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestBusyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('inital dom', () => {
    it('background', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-busy-background']"));

      expect(background.styles).toEqual({
        position: 'absolute',
        top: '0',
        right: '0',
        bottom: '0',
        left: '0',
        zIndex: '10000',
        opacity: '0.4',
        backgroundColor: '#EEEEEE',
        display: 'none'
      });
    });

    it('spinner', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      expect(spinner.styles).toEqual(<any>{
        position: 'absolute',
        top: '50%',
        left: '50%',
        bottom: '5px',
        right: '5px',
        zIndex: '10001',
        maxHeight: '24px',
        maxWidth: '24px',
        backgroundImage: jasmine.anything(),
        backgroundRepeat: 'no-repeat',
        backgroundPositionX: '50%',
        transform: 'translate(-50%, -50%)',
        display: 'none', 
        backgroundSize: 'contain'
      });
    });
  });

  describe('busy functionality', () => {
    it('should set the background and spinner to display block when busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-busy-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.busy = true;
      fixture.detectChanges();

      expect(background.styles['display']).toBe('block');
      expect(spinner.styles['display']).toBe('block');
    });

    it('should set the background and spinner to display none when not busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-busy-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.busy = true;
      fixture.detectChanges();

      component.busy = false;
      fixture.detectChanges();

      expect(background.styles['display']).toBe('none');
      expect(spinner.styles['display']).toBe('none');
    });
  });

  describe('position functionality', () => {

    it('should position the spinner both horizontally and vertically center to the parent when the position is set to center', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.position = 'centre';
      fixture.detectChanges();

      expect(spinner.styles['left']).toBe('50%');
      expect(spinner.styles['top']).toBe('50%');
      expect(spinner.styles['transform']).toBe('translate(-50%, -50%)');
    });

    it('should position the spinner at the top of parent but still horizontally center when position is set to top', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.position = 'top';
      fixture.detectChanges();

      expect(spinner.styles['left']).toBe('50%');
      expect(spinner.styles['top']).toBe('0');
      expect(spinner.styles['transform']).toBe('translate(-50%, -0)');
    });
  });

  describe('size functionality', () => {
    it('should set the background size property to 24 x 24 when small', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.size = 'small';
      fixture.detectChanges();

      expect(spinner.styles['maxHeight']).toBe('24px');
      expect(spinner.styles['maxWidth']).toBe('24px');
    });

    it('should set the background size property to 48 x 48 when medium', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.size = 'medium';
      fixture.detectChanges();

      expect(spinner.styles['maxHeight']).toBe('48px');
      expect(spinner.styles['maxWidth']).toBe('48px');
    });

    it('should set the background size property to 96 x 96 when large', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.size = 'large';
      fixture.detectChanges();

      expect(spinner.styles['maxHeight']).toBe('96px');
      expect(spinner.styles['maxWidth']).toBe('96px');
    });
  });
});
