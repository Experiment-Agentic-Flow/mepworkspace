import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TestHelper } from '../../test-helper';
import { BannerComponent } from './banner.component';
import { BannerService } from './banner-service';

describe('BannerComponent', () => {
  let component: BannerComponent;
  let fixture: ComponentFixture<BannerComponent>;
  let helper: TestHelper;

  beforeEach(async () => {
    jest.resetAllMocks();
    await TestBed.configureTestingModule({
      imports: [BannerComponent],
      providers: [provideZoneChangeDetection()],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(BannerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    helper = new TestHelper(fixture.debugElement);
  });

  it('should create the component with bannerService injected when initialized', () => {
    expect(component).toBeDefined();
    expect(component.bannerService).toBeInstanceOf(BannerService);
    expect(component.bannerService.caller).toBeUndefined();
    expect(component.bannerService.message).toBeUndefined();
    expect(component.bannerService.buttonText).toBeUndefined();
    const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
    expect(bannerDiv.hidden).toBe(true);
  });

  describe('banner visibility', () => {
    it('should hide the banner when no caller is set', () => {
      expect(component.bannerService.caller).toBeUndefined();
      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      expect(bannerDiv.hidden).toBe(true);
    });

    it('should show the banner when showMessage is called', () => {
      component.bannerService.showMessage('caller', 'Test message', 'OK');
      fixture.detectChanges();

      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      expect(bannerDiv.hidden).toBe(false);
    });

    it('should hide the banner when readMessage is called after showMessage', () => {
      component.bannerService.showMessage('caller', 'Test message', 'OK');
      fixture.detectChanges();

      component.bannerService.readMessage();
      fixture.detectChanges();

      expect(component.bannerService.caller).toBeUndefined();
      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      expect(bannerDiv.hidden).toBe(true);
    });
  });

  describe('banner content', () => {
    it('should display the message and button text when showMessage is called', () => {
      component.bannerService.showMessage('caller', 'Test message', 'Close');
      fixture.detectChanges();

      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      const msgElem = helper.getById('banner-msg');
      const btnElem = helper.getById('banner-btn');
      expect(bannerDiv.hidden).toBe(false);
      expect(msgElem.innerHTML).toBe('Test message');
      expect(btnElem.innerHTML).toBe('Close');
    });

    it('should clear message and buttonText when readMessage is called', () => {
      component.bannerService.showMessage('caller', 'Test message', 'Close');
      fixture.detectChanges();

      component.bannerService.readMessage();
      fixture.detectChanges();

      expect(component.bannerService.message).toBeUndefined();
      expect(component.bannerService.buttonText).toBeUndefined();
      expect(component.bannerService.caller).toBeUndefined();
      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      expect(bannerDiv.hidden).toBe(true);
    });
  });

  describe('button click', () => {
    it('should call readMessage and hide banner when button is clicked', () => {
      component.bannerService.showMessage('caller', 'Test message', 'Dismiss');
      fixture.detectChanges();
      const readMessageSpy = jest.spyOn(component.bannerService, 'readMessage');

      const btnElem = helper.getById<HTMLAnchorElement>('banner-btn');
      btnElem.click();
      fixture.detectChanges();

      expect(readMessageSpy).toHaveBeenCalledTimes(1);
      expect(component.bannerService.caller).toBeUndefined();
      expect(component.bannerService.message).toBeUndefined();
      expect(component.bannerService.buttonText).toBeUndefined();
      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      expect(bannerDiv.hidden).toBe(true);
    });

    it('should emit messageRead event when banner button is clicked', () => {
      component.bannerService.showMessage('caller', 'Test message', 'Dismiss');
      fixture.detectChanges();

      let emitCount = 0;
      component.bannerService.messageRead.subscribe(() => emitCount++);

      const btnElem = helper.getById<HTMLAnchorElement>('banner-btn');
      btnElem.click();
      fixture.detectChanges();

      expect(emitCount).toBe(1);
      const bannerDiv = helper.getByClassName<HTMLDivElement>('alert-primary');
      expect(bannerDiv.hidden).toBe(true);
    });
  });
});
