import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SaveTemplateComponent } from './save-template.component';
import { DialogRef } from '@ngneat/dialog';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { By } from '@angular/platform-browser';
import { NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('SaveTemplateComponent', () => {
  let component: SaveTemplateComponent;
  let fixture: ComponentFixture<SaveTemplateComponent>;
  let dialogRefSpy: jest.Mocked<Partial<DialogRef>>;

  beforeEach(async () => {
    dialogRefSpy = {
      'close': jest.fn()
    };

    await TestBed.configureTestingModule({
      declarations: [SaveTemplateComponent],
      imports: [CommonModule, FormsModule],
      providers: [{ provide: DialogRef, useValue: dialogRefSpy },
        provideZoneChangeDetection()
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(SaveTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close the dialog without a value when onCancel is called', () => {
    component.onCancel();
    expect(dialogRefSpy.close).toHaveBeenCalledWith();
  });

  it('should close the dialog with the template name when onSave is called', () => {
    component.templateName = 'Test Template';
    component.onSave();
    expect(dialogRefSpy.close).toHaveBeenCalledWith('Test Template');
  });
});