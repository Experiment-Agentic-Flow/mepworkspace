import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ToastComponent } from './toast.component';
import { ToastConfig, LinkMessage } from '@hcworkspace/vendorweb3d/shared/model';

describe('ToastComponent', () => {
  let component: ToastComponent;
  let fixture: ComponentFixture<ToastComponent>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      declarations: [ToastComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ToastComponent);
    component = fixture.componentInstance;
  });

  describe('ngOnInit', () => {
    jest.useFakeTimers();

    it('should emit showToastNotificationChange(false) after 8 seconds', () => {
      const spy = jest.spyOn(component.showToastNotificationChange, 'emit');

      component.ngOnInit();

      jest.advanceTimersByTime(8000);

      expect(spy).toHaveBeenCalledWith(false);
    });

    afterEach(() => {
      jest.useRealTimers();
    });
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should set the toastConfig input property', () => {
    const mockToastConfig: ToastConfig = {
      width: '560px',
      mode: 'success',
      linkMessage: null,
      filesCount: 2,
      message: 'Test message',
      icon: '/assets/images/icons/icon-check.svg',
    };

    component.toastConfig = mockToastConfig;
    expect(component.toastConfig).toEqual(mockToastConfig);
  });

  it('should emit reviewList when reviewDownloadList is called', () => {
    const reviewListSpy = jest.spyOn(component.reviewList, 'emit');
    component.reviewDownloadList();
    expect(reviewListSpy).toHaveBeenCalled();
  });

  it('should emit reviewHistory when reviewDownloadHistory is called', () => {
    const reviewHistorySpy = jest.spyOn(component.reviewHistory, 'emit');
    component.reviewDownloadHistory();
    expect(reviewHistorySpy).toHaveBeenCalled();
  });

  it('should emit reviewStatus when reviewRequestStatus is called', () => {
    const reviewStatusSpy = jest.spyOn(component.reviewStatus, 'emit');
    component.reviewRequestStatus();
    expect(reviewStatusSpy).toHaveBeenCalled();
  });

  it('should have a toastLinkMessage property set to LinkMessage', () => {
    expect(component.toastLinkMessage).toBe(LinkMessage);
  });
});
