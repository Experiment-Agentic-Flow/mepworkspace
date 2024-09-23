import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadListPopupComponent } from './download-list-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject } from 'rxjs';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { PopupActionsConfig, PopupType, files } from '@hcworkspace/vendorweb3d/shared/model';
import { BasePopupComponent } from '../base-popup/base-popup.component';
import { PopupFilesComponent } from '../popup-files/popup-files.component';
import { PopupTitleComponent } from '../popup-title/popup-title.component';
import { PopupActionsComponent } from '../popup-actions/popup-actions.component';

describe('DownloadListPopupComponent', () => {
  let component: DownloadListPopupComponent;
  let fixture: ComponentFixture<DownloadListPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;

  beforeEach(async () => {
    showPopupSubject = new BehaviorSubject<boolean>(false);

    const popupControlServiceMock = {
      showDownloadListPopup: showPopupSubject.asObservable(),
      switchPopup: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [
        DownloadListPopupComponent,
        BasePopupComponent,
        PopupFilesComponent,
        PopupTitleComponent,
        PopupActionsComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadListPopupComponent);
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
    expect(component.popupType).toBe(PopupType.DownloadList);
  });

  it('should update showPopup$ when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.showPopup$.subscribe((showPopup) => {
      expect(showPopup).toBe(true);
    });
  });

  it('should have correct button config for clearing the list', () => {
    const expectedConfig: PopupActionsConfig = {
      icon: '/assets/images/icons/icon-trash.svg',
      text: 'Clear List',
    };
    expect(component.buttonConfig).toEqual(expectedConfig);
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.DownloadList);
  });

  it('should initialize files with the correct values', () => {
    expect(component.files).toEqual(files);
  });

  it('should delete file by ID', () => {
    const initialLength = component.files.length;
    const fileIdToDelete = component.files[0].id;
    component.deleteFiles(fileIdToDelete);
    expect(component.files.length).toBe(initialLength - 1);
    expect(component.files.find(file => file.id === fileIdToDelete)).toBeUndefined();
  });
});
