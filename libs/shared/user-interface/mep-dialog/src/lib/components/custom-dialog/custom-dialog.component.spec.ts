import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DxTemplateDirective, DxTooltipComponent } from 'devextreme-angular';
import { MockComponent, MockDirective } from 'ng-mocks';
import { CustomDialogComponent } from './custom-dialog.component';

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
      providers: [{ provide: DialogRef, useFactory: () => dialogRef }],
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
    it('should set dontShowAgain to true when checkbox is checked', () => {
      const mockEvent = {
        target: { checked: true } as HTMLInputElement,
      } as unknown as Event;

      component.onDontShowAgainChange(mockEvent);

      expect(component.dontShowAgain).toBe(true);
    });

    it('should set dontShowAgain to false when checkbox is unchecked', () => {
      component.dontShowAgain = true;
      const mockEvent = {
        target: { checked: false } as HTMLInputElement,
      } as unknown as Event;

      component.onDontShowAgainChange(mockEvent);

      expect(component.dontShowAgain).toBe(false);
    });

    it('should handle multiple checkbox toggle events', () => {
      const checkedEvent = {
        target: { checked: true } as HTMLInputElement,
      } as unknown as Event;
      const uncheckedEvent = {
        target: { checked: false } as HTMLInputElement,
      } as unknown as Event;

      component.onDontShowAgainChange(checkedEvent);
      expect(component.dontShowAgain).toBe(true);

      component.onDontShowAgainChange(uncheckedEvent);
      expect(component.dontShowAgain).toBe(false);

      component.onDontShowAgainChange(checkedEvent);
      expect(component.dontShowAgain).toBe(true);
    });
  });

  describe('closeDialog', () => {
    beforeEach(() => {
      dialogRef.close = jest.fn();
    });

    describe('when showDontShowAgain is false or undefined', () => {
      it('should call ref.close with true when confirmed is true', () => {
        component.ref.data.showDontShowAgain = false;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith(true);
      });

      it('should call ref.close with false when confirmed is false', () => {
        component.ref.data.showDontShowAgain = false;

        component.closeDialog(false);

        expect(component.ref.close).toHaveBeenCalledWith(false);
      });

      it('should call ref.close with boolean when showDontShowAgain is undefined', () => {
        component.ref.data.showDontShowAgain = undefined;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith(true);
      });

      it('should not include dontShowAgain in result', () => {
        component.ref.data.showDontShowAgain = undefined;
        component.dontShowAgain = true;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith(true);
        expect(component.ref.close).not.toHaveBeenCalledWith(expect.objectContaining({ dontShowAgain: true }));
      });
    });

    describe('when showDontShowAgain is true', () => {
      beforeEach(() => {
        component.ref.data.showDontShowAgain = true;
      });

      it('should call ref.close with DialogResult when confirmed is true', () => {
        component.dontShowAgain = false;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith({
          confirmed: true,
          dontShowAgain: false,
        });
      });

      it('should call ref.close with DialogResult when confirmed is false', () => {
        component.dontShowAgain = false;

        component.closeDialog(false);

        expect(component.ref.close).toHaveBeenCalledWith({
          confirmed: false,
          dontShowAgain: false,
        });
      });

      it('should include dontShowAgain as true in result when checkbox is checked', () => {
        component.dontShowAgain = true;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith({
          confirmed: true,
          dontShowAgain: true,
        });
      });

      it('should include dontShowAgain as false in result when checkbox is unchecked', () => {
        component.dontShowAgain = false;

        component.closeDialog(false);

        expect(component.ref.close).toHaveBeenCalledWith({
          confirmed: false,
          dontShowAgain: false,
        });
      });

      it('should handle confirmed=true with dontShowAgain=true', () => {
        component.dontShowAgain = true;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith({
          confirmed: true,
          dontShowAgain: true,
        });
      });

      it('should handle confirmed=false with dontShowAgain=true', () => {
        component.dontShowAgain = true;

        component.closeDialog(false);

        expect(component.ref.close).toHaveBeenCalledWith({
          confirmed: false,
          dontShowAgain: true,
        });
      });
    });

    describe('edge cases', () => {
      it('should set dontShowAgain to undefined when showDontShowAgain is false even if dontShowAgain is true', () => {
        component.ref.data.showDontShowAgain = false;
        component.dontShowAgain = true;

        component.closeDialog(true);

        expect(component.ref.close).toHaveBeenCalledWith(true);
      });

      it('should handle multiple close attempts', () => {
        component.ref.data.showDontShowAgain = true;
        component.dontShowAgain = true;

        component.closeDialog(true);
        component.closeDialog(false);

        expect(component.ref.close).toHaveBeenCalledTimes(2);
        expect(component.ref.close).toHaveBeenNthCalledWith(1, {
          confirmed: true,
          dontShowAgain: true,
        });
        expect(component.ref.close).toHaveBeenNthCalledWith(2, {
          confirmed: false,
          dontShowAgain: true,
        });
      });
    });
  });
});
