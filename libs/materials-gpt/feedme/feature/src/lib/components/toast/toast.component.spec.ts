import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToastComponent } from './toast.component';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ToastComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    jest.useFakeTimers();

    it('should emit showToastNotificationChange(false) after 6 seconds', () => {
      const spy = jest.spyOn(component.showToastNotificationChange, 'emit');

      component.ngOnInit();

      jest.advanceTimersByTime(6000);

      expect(spy).toHaveBeenCalledWith(false);
    });

    afterEach(() => {
      jest.useRealTimers();
    });
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
