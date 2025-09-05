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
});
