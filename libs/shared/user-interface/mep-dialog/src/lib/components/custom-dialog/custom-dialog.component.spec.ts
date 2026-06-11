import { Directive, Input, provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective } from 'ng-mocks';
import { By } from '@angular/platform-browser';
import { CustomDialogComponent } from './custom-dialog.component';
import { MEPDialogResult } from './models/dialog-options';

describe('CustomDialogComponent', () => {
  let component: CustomDialogComponent;
  let fixture: ComponentFixture<CustomDialogComponent>;

  @Directive({
    selector: '[dialogClose]',
    standalone: false,
  })
  class DialogCloseStubDirective {
    @Input() dialogClose: any;
  }

  let dialogRef = {
    data: {
      title: 'Test Title',
      message: 'test Message',
      secondaryButtonText: 'Secondary text',
      primaryButtonText: 'Primary text',
      useInnerHTML: false,
    },
    close: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        CustomDialogComponent,
        DialogCloseStubDirective,
        MockComponent(DxTooltipComponent),
        MockDirective(DxTemplateDirective),
      ],
      providers: [{ provide: DialogRef, useFactory: () => dialogRef },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CustomDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the title, message as string when useInnerHTML is false and button text from the values passed in the Dialog ref', () => {
    fixture = TestBed.createComponent(CustomDialogComponent);
    component = fixture.componentInstance;
    component.ref.data.useInnerHTML = false;
    component.ref.data.message = 'test Message <b> bold text<b/>';
    fixture.detectChanges();
    let title = fixture.nativeElement.querySelector('#modalTitle');
    let message = fixture.nativeElement.querySelector('#modalBody');
    let cancelButton = fixture.nativeElement.querySelector('#modalCancel');
    let submitButton = fixture.nativeElement.querySelector('#modalSubmit');

    expect(title.textContent).toEqual('Test Title');
    expect(message.textContent).toEqual(' test Message <b> bold text<b/> ');
    expect(cancelButton.textContent).toEqual(' Secondary text ');
    expect(submitButton.textContent).toEqual(' Primary text ');
  });

  describe('afterViewInit', () => {
    it('should set focus to the submit button', () => {
      const focusSpy = jest.spyOn(component.submitButton.nativeElement, 'focus');

      component.ngAfterViewInit();

      expect(focusSpy).toHaveBeenCalled();
    });
  });

  it('should set the message as html from the values passed in the Dialog ref when useInnerHTML is true', () => {
    fixture = TestBed.createComponent(CustomDialogComponent);
    fixture.componentInstance.ref.data.useInnerHTML = true;
    fixture.componentInstance.ref.data.message = 'Test message <b>bold color</b>';
    fixture.detectChanges();

    let title = fixture.nativeElement.querySelector('#modalTitle');
    let message = fixture.nativeElement.querySelector('#modalBody');
    let cancelButton = fixture.nativeElement.querySelector('#modalCancel');
    let submitButton = fixture.nativeElement.querySelector('#modalSubmit');

    expect(title.textContent).toEqual('Test Title');
    expect(message.textContent).toEqual('Test message bold color');
    expect(cancelButton.textContent).toEqual(' Secondary text ');
    expect(submitButton.textContent).toEqual(' Primary text ');
  });

  describe('onDontShowAgainChange', () => {
    let localStorageSetItemSpy: jest.SpyInstance;

    beforeEach(() => {
      localStorageSetItemSpy = jest.spyOn(Storage.prototype, 'setItem');
      localStorage.clear();
    });

    afterEach(() => {
      localStorageSetItemSpy.mockRestore();
      localStorage.clear();
    });

    it('should store "true" in localStorage when checkbox is checked', () => {
      const mockCheckbox = document.createElement('input');
      mockCheckbox.type = 'checkbox';
      mockCheckbox.checked = true;

      const mockEvent = { target: mockCheckbox } as unknown as Event;
      component.dialogOptions.doNotShowAgainOptions = { key: 'test-dialog-key'};

      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith('test-dialog-key', 'true');
    });

    it('should store "false" in localStorage when checkbox is unchecked', () => {
      const mockCheckbox = document.createElement('input');
      mockCheckbox.type = 'checkbox';
      mockCheckbox.checked = false;

      const mockEvent = { target: mockCheckbox } as unknown as Event;
      component.dialogOptions.doNotShowAgainOptions = { key: 'test-dialog-key'};

      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith('test-dialog-key', 'false');
    });

    it('should use the correct key from dialog options when storing in localStorage', () => {
      const mockCheckbox = document.createElement('input');
      mockCheckbox.type = 'checkbox';
      mockCheckbox.checked = true;

      const mockEvent = { target: mockCheckbox } as unknown as Event;
      const customKey = 'my-custom-dialog-key';
      component.dialogOptions.doNotShowAgainOptions = { key: customKey};

      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith(customKey, 'true');
    });

    it('should overwrite existing localStorage value when checkbox state changes', () => {
      const mockCheckbox = document.createElement('input');
      mockCheckbox.type = 'checkbox';
      const key = 'test-dialog-key';
      component.dialogOptions.doNotShowAgainOptions = { key};

      // First set to true
      mockCheckbox.checked = true;
      let mockEvent = { target: mockCheckbox } as unknown as Event;
      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith(key, 'true');
      expect(localStorageSetItemSpy).toHaveBeenCalledTimes(1);

      // Then set to false
      mockCheckbox.checked = false;
      mockEvent = { target: mockCheckbox } as unknown as Event;
      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith(key, 'false');
      expect(localStorageSetItemSpy).toHaveBeenCalledTimes(2);
    });

    it('should handle multiple different keys independently', () => {
      const mockCheckbox = document.createElement('input');
      mockCheckbox.type = 'checkbox';
      mockCheckbox.checked = true;

      const key1 = 'dialog-key-1';
      const key2 = 'dialog-key-2';

      // First dialog key
      component.dialogOptions.doNotShowAgainOptions = { key: key1};
      let mockEvent = { target: mockCheckbox } as unknown as Event;
      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith(key1, 'true');

      // Second dialog key
      component.dialogOptions.doNotShowAgainOptions = { key: key2};
      mockEvent = { target: mockCheckbox } as unknown as Event;
      component.onDontShowAgainChange(mockEvent);

      expect(localStorageSetItemSpy).toHaveBeenCalledWith(key2, 'true');
      expect(localStorageSetItemSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('footer', () => {
    afterEach(() => {
      dialogRef.data.outlineButtonText = undefined;
      dialogRef.data.doNotShowAgainOptions = undefined;
      dialogRef.data.secondaryButtonText = 'Secondary text';
      dialogRef.data.primaryButtonText = 'Primary text';
    });

    describe('with-checkbox class', () => {
      it('should apply with-checkbox class to footer when doNotShowAgainOptions is set', () => {
        component.dialogOptions.doNotShowAgainOptions = { key: 'test-key' };
        fixture.detectChanges();

        const footer = fixture.nativeElement.querySelector('#modalFooter');

        expect(footer.classList).toContain('with-checkbox');
      });

      it('should not apply with-checkbox class to footer when doNotShowAgainOptions is not set', () => {
        component.dialogOptions.doNotShowAgainOptions = undefined;
        fixture.detectChanges();

        const footer = fixture.nativeElement.querySelector('#modalFooter');

        expect(footer.classList).not.toContain('with-checkbox');
      });
    });

    describe('dont-show-again container', () => {
      it('should render dont-show-again-container when doNotShowAgainOptions is set', () => {
        component.dialogOptions.doNotShowAgainOptions = { key: 'test-key' };
        fixture.detectChanges();

        const container = fixture.nativeElement.querySelector('.dont-show-again-container');

        expect(container).not.toBeNull();
      });

      it('should not render dont-show-again-container when doNotShowAgainOptions is not set', () => {
        component.dialogOptions.doNotShowAgainOptions = undefined;
        fixture.detectChanges();

        const container = fixture.nativeElement.querySelector('.dont-show-again-container');

        expect(container).toBeNull();
      });
    });

    describe('outline button', () => {
      it('should render the outline button when outlineButtonText is set', () => {
        component.dialogOptions.outlineButtonText = 'Outline Action';
        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('.theme-button-outline');

        expect(button).not.toBeNull();
        expect(button.textContent.trim()).toBe('Outline Action');
      });

      it('should not render the outline button when outlineButtonText is not set', () => {
        component.dialogOptions.outlineButtonText = undefined;
        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('.theme-button-outline');

        expect(button).toBeNull();
      });

      it('should bind dialogClose to MEPDialogResult.Outline on the outline button', () => {
        component.dialogOptions.outlineButtonText = 'Outline Action';
        fixture.detectChanges();

        const buttonEl = fixture.debugElement.query(By.css('.theme-button-outline'));

        expect(buttonEl.injector.get(DialogCloseStubDirective).dialogClose).toBe(MEPDialogResult.Outline);
      });
    });

    describe('secondary button', () => {
      it('should not render the secondary button when secondaryButtonText is not set', () => {
        component.dialogOptions.secondaryButtonText = undefined;
        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('.btn-secondary');

        expect(button).toBeNull();
      });

      it('should bind dialogClose to MEPDialogResult.Secondary on the secondary button', () => {
        const buttonEl = fixture.debugElement.query(By.css('.btn-secondary'));

        expect(buttonEl.injector.get(DialogCloseStubDirective).dialogClose).toBe(MEPDialogResult.Secondary);
      });
    });

    describe('primary button', () => {
      it('should not render the primary button when primaryButtonText is not set', () => {
        component.dialogOptions.primaryButtonText = undefined;
        fixture.detectChanges();

        const button = fixture.nativeElement.querySelector('#modalSubmit');

        expect(button).toBeNull();
      });

      it('should bind dialogClose to MEPDialogResult.Primary on the primary button', () => {
        const buttonEl = fixture.debugElement.query(By.css('#modalSubmit'));

        expect(buttonEl.injector.get(DialogCloseStubDirective).dialogClose).toBe(MEPDialogResult.Primary);
      });
    });
  });
});
