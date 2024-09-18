import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductPopupFilesComponent } from './product-popup-files.component';
import { DxDataGridModule } from 'devextreme-angular';
import { DxiColumnModule, DxoSelectionModule } from 'devextreme-angular/ui/nested';
import { files } from '@hcworkspace/vendorweb3d/shared/model';

describe('ProductPopupFilesComponent', () => {
  let component: ProductPopupFilesComponent;
  let fixture: ComponentFixture<ProductPopupFilesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProductPopupFilesComponent],
      imports: [DxDataGridModule, DxoSelectionModule, DxiColumnModule],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductPopupFilesComponent);
    component = fixture.componentInstance;
    component.files = files;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
