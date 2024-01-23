import { Directive, Input } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DialogRef } from '@ngneat/dialog';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { CustomDialogComponent } from './custom-dialog.component';
import { DxTooltipModule } from 'devextreme-angular';

describe('CustomDialogComponent', () => {
  let component: CustomDialogComponent;
  let fixture: ComponentFixture<CustomDialogComponent>;

  @Directive({ selector: '[dialogClose]' })
  class DialogCloseStubDirective {
    @Input() dialogClose: any;
  }

  let dialogRef = {
    data: {
      title: 'Test Title',
      message: 'test Message',
      secondaryButtonText: 'Secondary text',
      primaryButtonText: 'Primary text',
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }), 
        DxTooltipModule
      ],
      declarations: [CustomDialogComponent, DialogCloseStubDirective],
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

  it('should set the title,message and button text from the values passed in the Dialog ref', () => {
    let title = fixture.nativeElement.querySelector('#modalTitle');
    let message = fixture.nativeElement.querySelector('#modalBody');
    let cancelButton = fixture.nativeElement.querySelector('#modalCancel');
    let submitButton = fixture.nativeElement.querySelector('#modalSubmit');

    expect(title.textContent).toEqual('Test Title');
    expect(message.textContent).toEqual(' test Message ');
    expect(cancelButton.textContent).toEqual(' Secondary text ');
    expect(submitButton.textContent).toEqual(' Primary text ');
  });

  describe('afterViewInit', () => {
    it('should set focus to the submit button', () => {
      const focusSpy = spyOn(component.submitButton.nativeElement, 'focus');

      component.ngAfterViewInit();

      expect(focusSpy).toHaveBeenCalled();
    });
  });
});
