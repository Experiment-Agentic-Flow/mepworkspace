import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileReplacementPopupComponent } from './file-replacement-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { PopupDescription, PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('FileReplacementPopupComponent', () => {
  let component: FileReplacementPopupComponent;
  let fixture: ComponentFixture<FileReplacementPopupComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      setPopupResponse: jest.fn(),
      switchPopup: jest.fn(),
      popupDescription: new BehaviorSubject<PopupDescription>(null),
    };

    await TestBed.configureTestingModule({
      declarations: [FileReplacementPopupComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FileReplacementPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should handle popup hiding on cancel', () => {
    component.close();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Replace);
    expect(popupControlService.setPopupResponse).toHaveBeenCalledWith(PopupResponse.Cancel);
  });

  it('should handle popup hiding on replace', () => {
    component.replace();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Replace);
    expect(popupControlService.setPopupResponse).toHaveBeenCalledWith(PopupResponse.Replace);
  });

  it('should set description correctly for single file', () => {
    const description: PopupDescription = { fileCount: 1, fileName: 'test' };
    component['setDescription'](description);
    expect(component.description).toBe('“test” already exists. Replacing it will overwrite its existing contents.');
  });

  it('should set description correctly for multiple files', () => {
    const description: PopupDescription = { fileCount: 3, fileName: 'test' };
    component['setDescription'](description);
    expect(component.description).toBe('3 files including “test” already exist. Replacing them will overwrite their existing contents.');
  });

  it('should subscribe to popupDescription on init and update description', () => {
    const description: PopupDescription = { fileCount: 2, fileName: 'test' };
    popupControlService.popupDescription.next(description);
    fixture.detectChanges();
    expect(component.description).toBe('2 files including “test” already exist. Replacing them will overwrite their existing contents.');
  });
});
