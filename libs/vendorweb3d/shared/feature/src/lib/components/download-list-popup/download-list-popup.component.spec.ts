import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DownloadListPopupComponent } from './download-list-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject, of } from 'rxjs';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { PopupActionsConfig, PopupType, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { BasePopupComponent } from '../base-popup/base-popup.component';
import { PopupFilesComponent } from '../popup-files/popup-files.component';
import { PopupTitleComponent } from '../popup-title/popup-title.component';
import { PopupActionsComponent } from '../popup-actions/popup-actions.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';

describe('DownloadListPopupComponent', () => {
  let component: DownloadListPopupComponent;
  let fixture: ComponentFixture<DownloadListPopupComponent>;
  let popupControlService: PopupControlService;
  let searchFacade: Vendorweb3dSearchFacade;
  let showPopupSubject: BehaviorSubject<boolean>;
  let downloadsListSubject: BehaviorSubject<ProductFile[]>;

  beforeEach(async () => {
    showPopupSubject = new BehaviorSubject<boolean>(false);
    downloadsListSubject = new BehaviorSubject<ProductFile[]>([]); 

    const popupControlServiceMock = {
      showDownloadListPopup: showPopupSubject.asObservable(),
      switchPopup: jest.fn(),
    };

    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      downloadsList$: downloadsListSubject.asObservable(),
      removeDownload: jest.fn(),
      clearDownloadsList: jest.fn(),
    });

    await TestBed.configureTestingModule({
      declarations: [
        DownloadListPopupComponent,
        BasePopupComponent,
        PopupFilesComponent,
        PopupTitleComponent,
        PopupActionsComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        { provide: Vendorweb3dSearchFacade, useValue: searchFacadeStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(DownloadListPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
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

  it('should subscribe to downloadsList$ and update files', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '80' },
    ];
    
    downloadsListSubject.next(mockFiles);
    
    component.ngOnInit(); 
    expect(component.files).toEqual(mockFiles);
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

  it('should delete file by ID', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '80' },
    ];
    
    downloadsListSubject.next(mockFiles); 
    component.ngOnInit();

    const fileIdToDelete = component.files[0].id;
    component.deleteFiles(fileIdToDelete);

    expect(searchFacade.removeDownload).toHaveBeenCalledWith(fileIdToDelete);
  });

  it('should clear downloads list', () => {
    component.clearDownloadsList();
    expect(searchFacade.clearDownloadsList).toHaveBeenCalled();
  });
});
