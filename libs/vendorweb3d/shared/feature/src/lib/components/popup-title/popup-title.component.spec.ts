import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PopupTitleComponent } from './popup-title.component';
import { DxButtonModule } from 'devextreme-angular';

describe('PopupTitleComponent', () => {
  let component: PopupTitleComponent;
  let fixture: ComponentFixture<PopupTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PopupTitleComponent],
      imports: [DxButtonModule],
    }).compileComponents();

    fixture = TestBed.createComponent(PopupTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.close();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });
});
