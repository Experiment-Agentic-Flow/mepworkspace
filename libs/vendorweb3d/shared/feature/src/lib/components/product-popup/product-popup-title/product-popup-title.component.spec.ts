import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupTitleComponent } from './product-popup-title.component';
import { PopupControlService } from '@hcworkspace/vendorweb3d/shared/data-access';
import { DxButtonModule } from 'devextreme-angular';

describe('ProductPopupTitleComponent', () => {
  let component: ProductPopupTitleComponent;
  let fixture: ComponentFixture<ProductPopupTitleComponent>;
  let popupControlService: PopupControlService;

  beforeEach(async () => {
    const popupControlServiceMock = {
      switchPopup: jest.fn(),
      setData: jest.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [ProductPopupTitleComponent],
      imports: [DxButtonModule],
      providers: [{ provide: PopupControlService, useValue: popupControlServiceMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupTitleComponent);
    component = fixture.componentInstance;
    popupControlService = TestBed.inject(PopupControlService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call switchPopup and setData on handlePopupHiding', () => {
    component.handlePopupHiding();
    expect(popupControlService.switchPopup).toHaveBeenCalledWith(false);
    expect(popupControlService.setData).toHaveBeenCalledWith(null);
  });
});
