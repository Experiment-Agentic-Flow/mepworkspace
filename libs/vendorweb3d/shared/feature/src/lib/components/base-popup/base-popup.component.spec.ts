import { ComponentFixture, TestBed } from '@angular/core/testing';
import { BasePopupComponent } from './base-popup.component';
import { DxPopupModule } from 'devextreme-angular';

describe('BasePopupComponent', () => {
  let component: BasePopupComponent;
  let fixture: ComponentFixture<BasePopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [BasePopupComponent],
      imports: [DxPopupModule]
    }).compileComponents();

    fixture = TestBed.createComponent(BasePopupComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    document.body.style.overflow = '';
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });


  it('should initialize with default visible value', () => {
    expect(component.visible).toBe(false);
  });

  it('should emit closePopup event when close() is called', () => {
    const closePopupEmitSpy = jest.spyOn(component.closePopup, 'emit');

    component.onPopupHidden();

    expect(closePopupEmitSpy).toHaveBeenCalled();
  });
});
