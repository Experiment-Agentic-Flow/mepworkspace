import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupFooterComponent } from './route-folder-popup-footer.component';

describe('RouteFolderPopupFooterComponent', () => {
  let component: RouteFolderPopupFooterComponent;
  let fixture: ComponentFixture<RouteFolderPopupFooterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouteFolderPopupFooterComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupFooterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
