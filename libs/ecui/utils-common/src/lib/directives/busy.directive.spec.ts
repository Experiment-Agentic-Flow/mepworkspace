import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { BusyDirective } from './busy.directive';

@Component({
  template: `<input type="text" [mepBusy]="busy" [mepBusySize]="size" [mepBusyPosition]="position" />`,
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [BusyDirective],
})
class TestBusyComponent {
  busy = false;
  size = 'small';
  position = 'centre';
}

describe('BusyDirective', () => {
  let component: TestBusyComponent;
  let fixture: ComponentFixture<TestBusyComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [BusyDirective, TestBusyComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(TestBusyComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the host component and directive', () => {
      // COVERAGE_ONLY
      expect(component).toBeTruthy();
    });
  });

  describe('mepBusy', () => {
    it('should set the background and spinner to display block when busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-busy-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.busy = true;
      fixture.detectChanges();

      expect(background).toBeTruthy();
      expect(spinner).toBeTruthy();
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

  describe('mepBusyPosition', () => {
    it('should position the spinner both horizontally and vertically centre to the parent when the position is set to centre', () => {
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
      expect(spinner.styles['top']).toBe('0px');
      expect(spinner.styles['transform']).toBe('translate(-50%, -0)');
    });
  });

  describe('mepBusySize', () => {
    it('should set the spinner size to 24 x 24 when small', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.size = 'small';
      fixture.detectChanges();

      expect(spinner.styles['maxHeight']).toBe('24px');
      expect(spinner.styles['maxWidth']).toBe('24px');
    });

    it('should set the spinner size to 48 x 48 when medium', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.size = 'medium';
      fixture.detectChanges();

      expect(spinner.styles['maxHeight']).toBe('48px');
      expect(spinner.styles['maxWidth']).toBe('48px');
    });

    it('should set the spinner size to 96 x 96 when large', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-busy-spinner']"));

      component.size = 'large';
      fixture.detectChanges();

      expect(spinner.styles['maxHeight']).toBe('96px');
      expect(spinner.styles['maxWidth']).toBe('96px');
    });
  });
});
