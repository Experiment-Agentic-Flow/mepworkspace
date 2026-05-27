import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { PrintOptionComponent } from './print-option.component';
import { PrintOptions } from './print-options';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('PrintOptionComponent', () => {
  let component: PrintOptionComponent;
  let fixture: ComponentFixture<PrintOptionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        PrintOptionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    jest.resetAllMocks();
    fixture = TestBed.createComponent(PrintOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component with default print options', () => {
    expect(component).toBeTruthy();
    expect(component.printOptions).toBeInstanceOf(PrintOptions);
    expect(component.printOptions.showGridlines).toBe(false);
    expect(component.printOptions.indentLevels).toBe(false);
    expect(component.printOptions.includeGrandTotal).toBe(false);
    expect(component.printOptions.useSpreadsheetColors).toBe(false);
  });

  describe('toggleShowGridlines', () => {
    it('should set showGridlines to true when it was false', () => {
      component.toggleShowGridlines();
      expect(component.printOptions.showGridlines).toBe(true);
    });

    it('should set showGridlines back to false when toggled twice', () => {
      component.toggleShowGridlines();
      component.toggleShowGridlines();
      expect(component.printOptions.showGridlines).toBe(false);
    });
  });

  describe('toggleIndentLevels', () => {
    it('should set indentLevels to true when it was false', () => {
      component.toggleIndentLevels();
      expect(component.printOptions.indentLevels).toBe(true);
    });

    it('should set indentLevels back to false when toggled twice', () => {
      component.toggleIndentLevels();
      component.toggleIndentLevels();
      expect(component.printOptions.indentLevels).toBe(false);
    });
  });

  describe('toggleIncludeGrandTotal', () => {
    it('should set includeGrandTotal to true when it was false', () => {
      component.toggleIncludeGrandTotal();
      expect(component.printOptions.includeGrandTotal).toBe(true);
    });

    it('should set includeGrandTotal back to false when toggled twice', () => {
      component.toggleIncludeGrandTotal();
      component.toggleIncludeGrandTotal();
      expect(component.printOptions.includeGrandTotal).toBe(false);
    });
  });

  describe('toggleUseSpreadsheetColors', () => {
    it('should set useSpreadsheetColors to true when it was false', () => {
      component.toggleUseSpreadsheetColors();
      expect(component.printOptions.useSpreadsheetColors).toBe(true);
    });

    it('should set useSpreadsheetColors back to false when toggled twice', () => {
      component.toggleUseSpreadsheetColors();
      component.toggleUseSpreadsheetColors();
      expect(component.printOptions.useSpreadsheetColors).toBe(false);
    });
  });

  describe('onOk', () => {
    it('should emit the current printOptions when confirmed', () => {
      const emitSpy = jest.spyOn(component.close, 'emit');
      component.toggleShowGridlines();
      component.toggleIndentLevels();

      component.onOk();

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(component.printOptions);
      expect(component.printOptions.showGridlines).toBe(true);
      expect(component.printOptions.indentLevels).toBe(true);
    });

    it('should emit default printOptions when no toggles have been changed', () => {
      const emitSpy = jest.spyOn(component.close, 'emit');

      component.onOk();

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          showGridlines: false,
          indentLevels: false,
          includeGrandTotal: false,
          useSpreadsheetColors: false,
        })
      );
    });
  });

  describe('onCancel', () => {
    it('should emit undefined when cancelled', () => {
      const emitSpy = jest.spyOn(component.close, 'emit');

      component.onCancel();

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(undefined);
    });
  });

  describe('onKeyDown', () => {
    it('should emit undefined when Escape key is pressed', () => {
      const emitSpy = jest.spyOn(component.close, 'emit');

      component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);

      expect(emitSpy).toHaveBeenCalledTimes(1);
      expect(emitSpy).toHaveBeenCalledWith(undefined);
    });

    it('should not emit when a non-Escape key is pressed', () => {
      const emitSpy = jest.spyOn(component.close, 'emit');

      component.onKeyDown({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

      expect(emitSpy).not.toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
