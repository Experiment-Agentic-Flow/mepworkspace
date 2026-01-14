import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ModusWcModalComponent } from './modal.component';

describe('ModusWcModalComponent', () => {
  let component: ModusWcModalComponent;
  let fixture: ComponentFixture<ModusWcModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModusWcModalComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(ModusWcModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should show modal when showModal is called', () => {
    component.showModal();
    expect(component.isVisible()).toBe(true);
  });

  it('should close modal when closeModal is called', () => {
    component.showModal();
    component.closeModal();
    expect(component.isVisible()).toBe(false);
  });

  it('should emit close event when modal is closed', () => {
    const spy = jest.spyOn(component.close, 'emit');
    component.showModal();
    component.closeModal();
    expect(spy).toHaveBeenCalled();
  });
});
