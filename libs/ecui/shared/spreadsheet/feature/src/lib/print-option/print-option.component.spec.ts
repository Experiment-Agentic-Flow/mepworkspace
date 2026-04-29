import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { KeyboardEventKey } from '@hcworkspace/ecui/ui-common';
import { PrintOptionComponent } from './print-option.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

describe('PrintOptionComponent', () => {
  let component: PrintOptionComponent;
  let fixture: ComponentFixture<PrintOptionComponent>;

  beforeEach(async() => {
    await TestBed.configureTestingModule({
      imports: [
        PrintOptionComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(PrintOptionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('general', () => {
    it('should toggle print options and emit when actions are triggered', () => {
      expect(component).toBeTruthy();

      component.toggleShowGridlines();
      expect(component.printOptions.showGridlines).toBeTruthy();

      component.toggleIndentLevels();
      expect(component.printOptions.indentLevels).toBeTruthy();

      component.toggleIncludeGrandTotal();
      expect(component.printOptions.includeGrandTotal).toBeTruthy();

      component.toggleUseSpreadsheetColors();
      expect(component.printOptions.useSpreadsheetColors).toBeTruthy();
      component.onOk();

      const spy = jest.spyOn(component.close, 'emit');
      component.onKeyDown({ key: KeyboardEventKey.ArrowLeft } as KeyboardEvent);

      component.onKeyDown({ key: KeyboardEventKey.Escape } as KeyboardEvent);
      expect(spy).toHaveBeenCalled();
    });
  });

  afterAll(() => {
    TestBed.resetTestingModule();
  });
});
