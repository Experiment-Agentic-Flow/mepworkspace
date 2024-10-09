import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupComponent } from './product-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject } from 'rxjs';
import { PopupType, PRODUCT_CORE, ProductCore, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { ProductPopupActionsComponent } from './product-popup-actions/product-popup-actions.component';
import { ProductPopupTitleComponent } from './product-popup-title/product-popup-title.component';
import { ProductPopupFilesComponent } from './product-popup-files/product-popup-files.component';
import { BasePopupComponent } from '../base-popup/base-popup.component';

describe('ProductPopupComponent', () => {
  let component: ProductPopupComponent;
  let fixture: ComponentFixture<ProductPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;
  let dataSubject: BehaviorSubject<ProductCore>;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      addDownloads: jest.fn(),
    });

    showPopupSubject = new BehaviorSubject<boolean>(false);
    dataSubject = new BehaviorSubject<ProductCore>(null);

    const popupControlServiceMock = {
      showProductPopup: showPopupSubject.asObservable(),
      data: dataSubject.asObservable(),
      switchPopup: jest.fn(),
      setData: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [
        ProductPopupComponent,
        BasePopupComponent,
        ProductPopupActionsComponent,
        ProductPopupTitleComponent,
        ProductPopupFilesComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule],
      providers: [
        { provide: PopupControlService, useValue: popupControlServiceMock },
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => searchFacadeStub,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize popup and product on init', () => {
    component.ngOnInit();
    expect(component.product$).toStrictEqual(dataSubject.asObservable());
  });

  it('should update showPopup when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.ngOnInit();
    expect(component.showPopup).toBe(true);
  });

  it('should update product when dataSubject emits', () => {
    const product: ProductCore = PRODUCT_CORE;
    dataSubject.next(product);
    component.product$.subscribe((productData) => {
      expect(productData).toEqual(product);
    });
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Product);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
  });

  it('should set selected files', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '60' },
    ];
    component.setSelectedFiles(mockFiles);
    expect(component.selectedFiles).toEqual(mockFiles);
  });

  it('should add selected files to download list', () => {
    const mockFiles: ProductFile[] = [
      { id: 1, fileName: 'file1', fileType: '', size: '60' },
      { id: 2, fileName: 'file2', fileType: '', size: '60' },
    ];
    component.setSelectedFiles(mockFiles);
    component.addToDownloadList();
    expect(searchFacade.addDownloads).toHaveBeenCalledWith([]);
    expect(component.isVisibleToast).toBe(true);
  });

  it('should calculate height correctly', () => {
    component.isVisibleToast = false;
    component.calculateHeight();
    const expectedHeight = (window.innerHeight - (164 + 134)).toString();
    expect(component.calculatedHeight).toEqual(expectedHeight);

    component.isVisibleToast = true;
    component.calculateHeight();
    const expectedHeightWithToast = (window.innerHeight - (164 + 134 + 48)).toString();
    expect(component.calculatedHeight).toEqual(expectedHeightWithToast);
  });

  it('should switch popups and reset data when reviewDownloadList is called', () => {
    component.reviewDownloadList();
  
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, PopupType.Product);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(true, PopupType.Downloads);
    expect(component.selectedFiles).toEqual([]);
    expect(component.isVisibleToast).toBe(false);
  });

  it('should unsubscribe from observables on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalledWith();
  });
});
