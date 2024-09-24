import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadHistoryPopupComponent } from './download-history-popup.component';
import { files, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { BehaviorSubject } from 'rxjs';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { PopupFilesComponent } from '../popup-files/popup-files.component';
import { BasePopupComponent } from '../base-popup/base-popup.component';
import { PopupTitleComponent } from '../popup-title/popup-title.component';
import { PopupActionsComponent } from '../popup-actions/popup-actions.component';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';

describe('DownloadHistoryPopupComponent', () => {
  let component: DownloadHistoryPopupComponent;
  let fixture: ComponentFixture<DownloadHistoryPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    showPopupSubject = new BehaviorSubject<boolean>(false);

    const popupControlServiceMock = {
      showDownloadHistoryPopup: showPopupSubject.asObservable(),
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [
        DownloadHistoryPopupComponent,
        BasePopupComponent,
        PopupFilesComponent,
        PopupTitleComponent,
        PopupActionsComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadHistoryPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize showPopup$ and popupType on init', () => {
    component.ngOnInit();
    expect(component.showPopup$).toStrictEqual(showPopupSubject.asObservable());
    expect(component.popupType).toBe(PopupType.DownloadHistory);
  });

  it('should update showPopup$ when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.showPopup$.subscribe((showPopup) => {
      expect(showPopup).toBe(true);
    });
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.DownloadHistory);
  });

  it('should initialize files with the correct values', () => {
    expect(component.files).toEqual(files);
  });

  it('should set selected files', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '60' },
    ];
    component.setSelectedFiles(mockFiles);
    expect(component.selectedFiles).toEqual(mockFiles);
  });
});
