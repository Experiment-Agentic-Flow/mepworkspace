import { Component, DebugElement, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { SpinnerDirective } from './spinner.directive';
@Component({
  template: `
    <input
      type="text"
      [mepSpinner]="busy"
      [mepSpinnerSize]="size"
      [mepSpinnerPosition]="position"
      [mepSpinnerText]="spinnerText"
    />
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class TestSpinnerComponent {
  busy = false;
  size = 'small';
  position = 'centre';
  spinnerText = 'test text';
}

describe('SpinnerDirective', () => {
  let component: TestSpinnerComponent;
  let fixture: ComponentFixture<TestSpinnerComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [TestSpinnerComponent, SpinnerDirective],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TestSpinnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('busy functionality', () => {
    it('should set the background and spinner to display block when busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-spinner-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));
      const spinnerText = fixture.debugElement.query(By.css("[data-test='mep-spinner-text']"));

      component.busy = true;
      fixture.detectChanges();

      expect(background.styles['display']).toBe('block');
      expect(spinner.styles['display']).toBe('block');
      expect(spinnerText.styles['display']).toBe('block');
    });

    it('should set the background and spinner to display none when not busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-spinner-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));
      const spinnerText = fixture.debugElement.query(By.css("[data-test='mep-spinner-text']"));

      component.busy = true;
      fixture.detectChanges();

      component.busy = false;
      fixture.detectChanges();

      expect(background.styles['display']).toBe('none');
      expect(spinner.styles['display']).toBe('none');
      expect(spinnerText.styles['display']).toBe('none');
    });
  });

  describe('position functionality', () => {
    it('should position the spinner both horizontally and vertically center to the parent when the position is set to center', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));

      component.position = 'centre';
      fixture.detectChanges();

      expect(spinner.styles['left']).toBe('35%');
      expect(spinner.styles['top']).toBe('50%');
    });

    it('should position the spinner at the top of parent but still horizontally center when position is set to top', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));

      component.spinnerText = '';
      component.position = 'top';
      fixture.detectChanges();

      expect(spinner.styles['left']).toEqual('50%');
      expect(spinner.styles['top']).toEqual('0px');
    });

    it('should position the spinner children in the upper left corner of the parent', () => {
      const spinnerChildren: DebugElement[] = [];

      Array.from(Array(3).keys()).forEach((index) =>
        spinnerChildren.push(fixture.debugElement.query(By.css(`[data-test='mep-spinner div:nth-child(${index})']`)))
      );

      spinnerChildren.forEach((child) => {
        expect(child.styles['top']).toBe('0%');
        expect(child.styles['left']).toBe('0%');
      });
    });
  });

  describe('size functionality', () => {
    [
      { spinnerSize: 'small', divSize: '24px' },
      { spinnerSize: 'medium', divSize: '48px' },
      { spinnerSize: 'large', divSize: '96px' },
    ].forEach((testData) =>
      it('should set the spinner and children div size property properly for different spinner sizes', () => {
        const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));
        const spinnerChildren: DebugElement[] = [];

        Array.from(Array(3).keys()).forEach((index) =>
          spinnerChildren.push(fixture.debugElement.query(By.css(`[data-test='mep-spinner div:nth-child(${index})']`)))
        );
        component.size = testData.spinnerSize;
        fixture.detectChanges();

        expect(spinner.styles['height']).toBe(testData.divSize);
        expect(spinner.styles['width']).toBe(testData.divSize);

        spinnerChildren.forEach((child) => {
          expect(child.styles['height']).toBe(testData.divSize);
          expect(child.styles['width']).toBe(testData.divSize);
        });
      })
    );
  });

  describe('text functionality', () => {
    [
      { spinnerSize: 'small', textSize: '12px' },
      { spinnerSize: 'medium', textSize: '16px' },
      { spinnerSize: 'large', textSize: '24px' },
    ].forEach((testData) =>
      it('should set the spinner text size property properly for different spinner sizes', () => {
        const spinnerText = fixture.debugElement.query(By.css("[data-test='mep-spinner-text']"));

        component.size = testData.spinnerSize;
        fixture.detectChanges();

        expect(spinnerText.styles['font-size']).toBe(testData.textSize);
        expect(spinnerText.styles['top']).toBe('48%');
        expect(spinnerText.styles['left']).toBe('40%');
      })
    );

    it('should set the spinner text size property properly for different spinner sizes and spinner position', () => {
      const spinnerText = fixture.debugElement.query(By.css("[data-test='mep-spinner-text']"));

      component.position = 'top';
      fixture.detectChanges();

      expect(spinnerText.styles['font-size']).toBe('12px');
      expect(spinnerText.styles['top']).toBe('0px');
      expect(spinnerText.styles['left']).toBe('40%');
    });
  });
});
