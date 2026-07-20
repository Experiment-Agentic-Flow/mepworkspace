import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileReplacementPopupComponent } from './file-replacement-popup.component';
import { PopupControlService } from '../../services/popup/popup-control.service';
import { ReplaceFilesPopupDescription, PopupResponse, PopupType } from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';

describe('FileReplacementPopupComponent', () => {
  let component: FileReplacementPopupComponent;
  let fixture: ComponentFixture<FileReplacementPopupComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      setPopupResponse: jest.fn(),
      switchPopup: jest.fn(),
      replaceFilesPopupDescription: new BehaviorSubject<ReplaceFilesPopupDescription>(null),
    };

    await TestBed.configureTestingModule({
      declarations: [FileReplacementPopupComponent],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }, provideZoneChangeDetection()],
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
    const description: ReplaceFilesPopupDescription = { filesCount: 1, fileName: 'test' };
    component['setDescription'](description);
    expect(component.description).toBe('“test” already exists. Replacing it will overwrite its content.');
    expect(component.isDownloadingSingleFile).toBe(true);
  });

  it('should set description correctly for multiple files', () => {
    const description: ReplaceFilesPopupDescription = { filesCount: 3, fileName: 'test' };
    component['setDescription'](description);
    expect(component.description).toBe(
      'Multiple files, including “test”, already exist. Replacing them will overwrite their content.'
    );
    expect(component.isDownloadingSingleFile).toBe(false);
  });

  it('should subscribe to replaceFilesPopupDescription on init and update description', () => {
    const description: ReplaceFilesPopupDescription = { filesCount: 2, fileName: 'test' };
    popupControlService.replaceFilesPopupDescription.next(description);
    fixture.detectChanges();
    expect(component.description).toBe(
      'Multiple files, including “test”, already exist. Replacing them will overwrite their content.'
    );
    expect(component.isDownloadingSingleFile).toBe(false);
  });
});
