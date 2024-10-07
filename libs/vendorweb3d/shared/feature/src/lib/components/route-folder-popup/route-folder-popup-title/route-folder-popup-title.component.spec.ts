import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouteFolderPopupTitleComponent } from './route-folder-popup-title.component';
import { DxButtonModule } from 'devextreme-angular';

describe('RouteFolderPopupTitleComponent', () => {
  let component: RouteFolderPopupTitleComponent;
  let fixture: ComponentFixture<RouteFolderPopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [RouteFolderPopupTitleComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(RouteFolderPopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close is called', () => {
    jest.spyOn(component.closePopup, 'emit');
    component.close();
    expect(component.closePopup.emit).toHaveBeenCalled();
  });
});
