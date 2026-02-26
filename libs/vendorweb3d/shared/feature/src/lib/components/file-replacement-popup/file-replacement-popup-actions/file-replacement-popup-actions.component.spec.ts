import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { FileReplacementPopupActionsComponent } from './file-replacement-popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';

describe('FileReplacementPopupActionsComponent', () => {
  let component: FileReplacementPopupActionsComponent;
  let fixture: ComponentFixture<FileReplacementPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FileReplacementPopupActionsComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FileReplacementPopupActionsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit cancel event when cancelAction() is called', () => {
    const cancelEmitSpy = jest.spyOn(component.cancel, 'emit');

    component.cancelAction();

    expect(cancelEmitSpy).toHaveBeenCalled();
  });

  it('should emit replace event when replaceAction() is called', () => {
    const replaceEmitSpy = jest.spyOn(component.replace, 'emit');

    component.replaceAction();

    expect(replaceEmitSpy).toHaveBeenCalled();
  });
});
