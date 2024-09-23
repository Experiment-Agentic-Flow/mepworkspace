import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupComponent } from './product-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject } from 'rxjs';
import { PRODUCT_CORE, ProductCore, ProductFile } from '@hcworkspace/vendorweb3d/shared/model';
import { DxButtonModule, DxDataGridModule, DxPopupModule } from 'devextreme-angular';
import { PopupActionsComponent } from '../popup-actions/popup-actions.component';
import { PopupTitleComponent } from '../popup-title/popup-title.component';
import { PopupFilesComponent } from '../popup-files/popup-files.component';
import { BasePopupComponent } from '../base-popup/base-popup.component';

describe('ProductPopupComponent', () => {
  let component: ProductPopupComponent;
  let fixture: ComponentFixture<ProductPopupComponent>;
  let popupControlService: PopupControlService;
  let showPopupSubject: BehaviorSubject<boolean>;
  let dataSubject: BehaviorSubject<ProductCore>;

  beforeEach(async () => {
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
        PopupActionsComponent,
        PopupTitleComponent,
        PopupFilesComponent,
      ],
      imports: [DxPopupModule, DxButtonModule, DxDataGridModule],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize popup and product on init', () => {
    component.ngOnInit();
    expect(component.showPopup$).toStrictEqual(showPopupSubject.asObservable());
    expect(component.product$).toStrictEqual(dataSubject.asObservable());
  });

  it('should update showPopup when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    component.showPopup$.subscribe((showPopup) => {
      expect(showPopup).toBe(true);
    });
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
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false, component.popupTitleType);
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
});
