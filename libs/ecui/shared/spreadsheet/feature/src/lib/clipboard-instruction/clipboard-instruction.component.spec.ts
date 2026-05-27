import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockComponent } from 'ng-mocks';
import { PrimaryButtonComponent } from '@hcworkspace/ecui/ui-common';
import { ClipboardInstructionComponent } from './clipboard-instruction.component';

describe('ClipboardInstructionComponent', () => {
  let component: ClipboardInstructionComponent;
  let fixture: ComponentFixture<ClipboardInstructionComponent>;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
        ClipboardInstructionComponent,
        MockComponent(PrimaryButtonComponent),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ClipboardInstructionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('component creation', () => {
    it('should create the component', () => { // COVERAGE_ONLY
      expect(component).toBeDefined();
    });
  });

  describe('close output', () => {
    it('should emit false when the "don\'t ask" button fires onButton', () => {
      const emittedValues: boolean[] = [];
      component.close.subscribe((val: boolean) => emittedValues.push(val));

      const buttons = fixture.debugElement.queryAll(By.directive(PrimaryButtonComponent));
      const dontAskButton = buttons[0];
      dontAskButton.componentInstance.onButton.emit(new Event('click'));
      fixture.detectChanges();

      expect(emittedValues).toEqual([false]);
    });

    it('should emit true when the "close" button fires onButton', () => {
      const emittedValues: boolean[] = [];
      component.close.subscribe((val: boolean) => emittedValues.push(val));

      const buttons = fixture.debugElement.queryAll(By.directive(PrimaryButtonComponent));
      const closeButton = buttons[1];
      closeButton.componentInstance.onButton.emit(new Event('click'));
      fixture.detectChanges();

      expect(emittedValues).toEqual([true]);
    });
  });

  describe('template structure', () => {
    it('should render the title element when component is initialized', () => {
      const titleEl = fixture.debugElement.query(By.css('#clipboard-title'));
      expect(titleEl).not.toBeNull();
    });

    it('should render two primary buttons when component is initialized', () => {
      const buttons = fixture.debugElement.queryAll(By.directive(PrimaryButtonComponent));
      expect(buttons.length).toBe(2);
    });

    it('should render the buttons container when component is initialized', () => {
      const buttonsContainer = fixture.debugElement.query(By.css('#clipboard-buttons'));
      expect(buttonsContainer).not.toBeNull();
    });
  });
});