import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupActionsComponent } from './product-popup-actions.component';
import { DxButtonModule } from 'devextreme-angular';

describe('ProductPopupActionsComponent', () => {
  let component: ProductPopupActionsComponent;
  let fixture: ComponentFixture<ProductPopupActionsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupActionsComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupActionsComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  it('should emit add event', () => {
    jest.spyOn(component.add, 'emit');

    component.addToDownloadList();

    expect(component.add.emit).toHaveBeenCalled();
  });

  it('should emit download event', () => {
    jest.spyOn(component.download, 'emit');

    component.downloadFiles();

    expect(component.download.emit).toHaveBeenCalled();
  });

  it('should set the correct icon when hasExtendedAccess is true', () => {
    component.hasExtendedAccess = true;
    component.ngOnInit();

    expect(component.icon).toBe('/assets/images/icons/list-alt-add-24.svg');
  });

  it('should set the correct icon when hasExtendedAccess is false', () => {
    component.hasExtendedAccess = false;
    component.ngOnInit();

    expect(component.icon).toBe('/assets/images/icons/icon-need-sing-in.svg');
  });
});
