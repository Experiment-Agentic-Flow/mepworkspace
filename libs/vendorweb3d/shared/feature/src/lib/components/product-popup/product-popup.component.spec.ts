import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupComponent } from './product-popup.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { BehaviorSubject } from 'rxjs';
import { PRODUCT_CORE, ProductCore } from '@hcworkspace/vendorweb3d/shared/model';
import { DxPopupModule } from 'devextreme-angular';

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
      showPopup: showPopupSubject,
      data: dataSubject,
      switchPopup: jest.fn(),
      setData: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [ProductPopupComponent],
      imports: [DxPopupModule],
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
    expect(component.showPopup).toBe(false);
    expect(component.product).toBeNull();
  });

  it('should update showPopup when showPopupSubject emits', () => {
    showPopupSubject.next(true);
    expect(component.showPopup).toBe(true);
  });

  it('should update product when dataSubject emits', () => {
    const product: ProductCore = PRODUCT_CORE;
    dataSubject.next(product);
    expect(component.product).toEqual(product);
  });

  it('should handle popup hiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
  });

  it('should unsubscribe on destroy', () => {
    const unsubscribeSpy = jest.spyOn(component['unsubscribe$'], 'next');
    component.ngOnDestroy();
    expect(unsubscribeSpy).toHaveBeenCalled();
  });
});
