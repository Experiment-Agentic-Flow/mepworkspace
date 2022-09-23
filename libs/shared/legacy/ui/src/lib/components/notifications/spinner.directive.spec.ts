import { Component, DebugElement } from '@angular/core';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { using } from 'jasmine-test-cases';
import { SpinnerDirective } from './spinner.directive';
@Component({
  template: ` <input type="text" [mepSpinner]="busy" [mepSpinnerSize]="size" [mepSpinnerPosition]="position" /> `,
})
class TestSpinnerComponent {
  busy = false;
  size = 'small';
  position = 'centre';
}

describe('SpinnerDirective', () => {
  let component: TestSpinnerComponent;
  let fixture: ComponentFixture<TestSpinnerComponent>;

  beforeEach(
    waitForAsync(() => {
      TestBed.configureTestingModule({
        declarations: [TestSpinnerComponent, SpinnerDirective],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(TestSpinnerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('busy functionality', () => {
    it('should set the background and spinner to display block when busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-spinner-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));

      component.busy = true;
      fixture.detectChanges();

      expect(background.styles['display']).toBe('block');
      expect(spinner.styles['display']).toBe('block');
    });

    it('should set the background and spinner to display none when not busy', () => {
      const background = fixture.debugElement.query(By.css("[data-test='mep-spinner-background']"));
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));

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
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));

      component.position = 'centre';
      fixture.detectChanges();

      expect(spinner.styles['left']).toBe('50%');
      expect(spinner.styles['top']).toBe('50%');
    });

    it('should position the spinner at the top of parent but still horizontally center when position is set to top', () => {
      const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));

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
    using
      .cases(['small', '24px'], ['medium', '48px'], ['large', '96px'])
      .it(
        'should set the spinner and children div size property properly for different spinner sizes',
        (spinnerSize: string, divSize: string) => {
          const spinner = fixture.debugElement.query(By.css("[data-test='mep-spinner']"));
          const spinnerChildren: DebugElement[] = [];

          Array.from(Array(3).keys()).forEach((index) =>
            spinnerChildren.push(
              fixture.debugElement.query(By.css(`[data-test='mep-spinner div:nth-child(${index})']`))
            )
          );
          component.size = spinnerSize;
          fixture.detectChanges();

          expect(spinner.styles['height']).toBe(divSize);
          expect(spinner.styles['width']).toBe(divSize);

          spinnerChildren.forEach((child) => {
            expect(child.styles['height']).toBe(divSize);
            expect(child.styles['width']).toBe(divSize);
          });
        }
      );
  });
});
