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

  it('should set body overflow to hidden when the popup is shown', () => {
    component.onPopupShown();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('should reset body overflow when the popup is hidden', () => {
    component.onPopupShown();
    expect(document.body.style.overflow).toBe('hidden');

    component.onPopupHidden();
    expect(document.body.style.overflow).toBe('');
  });

  it('should reset body overflow on component destroy', () => {
    component.onPopupShown();
    expect(document.body.style.overflow).toBe('hidden');

    component.ngOnDestroy();
    expect(document.body.style.overflow).toBe('');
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
