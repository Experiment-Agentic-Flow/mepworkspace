import { ComponentFixture, TestBed } from '@angular/core/testing';

import { provideZoneChangeDetection } from '@angular/core';
import { FileReplacementPopupTitleComponent } from './file-replacement-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';

describe('FileReplacementPopupTitleComponent', () => {
  let component: FileReplacementPopupTitleComponent;
  let fixture: ComponentFixture<FileReplacementPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [FileReplacementPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [
        provideZoneChangeDetection()
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FileReplacementPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.close();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });
});
