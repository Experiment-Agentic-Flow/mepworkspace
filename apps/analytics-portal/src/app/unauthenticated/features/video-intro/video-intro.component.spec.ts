import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { PublicService } from '../../../../../src/app/services/public.service';
import { MockPublicService } from '../../../../../src/testing/mocks/mock-public.service';
import { BpmComponent } from '../bpm/bpm.component';
import { VideoIntroComponent } from './video-intro.component';
import { LogoutReasons } from '../../../home/models/logout-reasons';

describe('VideoIntroComponent', () => {
  let component: VideoIntroComponent;
  let fixture: ComponentFixture<VideoIntroComponent>;
  const mockPublicService = new MockPublicService();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      providers: [
        { provide: PublicService, useValue: mockPublicService },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(VideoIntroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set the proper values in the state service when the manf feature is displayed', async () => {
    const manfSpy = jest.spyOn(mockPublicService, 'setShowManufacturerFeature');
    component.showManufacturerFeature();
    expect(manfSpy).toHaveBeenCalledWith(true);
  });

  it('should set the proper values in the component when the manf feature is displayed', async () => {
    component.showManufacturerFeature();
    expect(component.showManufacturerFeatureFlag).toEqual(true);
  });

  it('should open an error toast a logaout reason is present in session storage ', async () => {
    const toastSpy = jest.spyOn(component.toastService, 'error');
    sessionStorage.setItem(LogoutReasons.logoutReason, LogoutReasons.userNotFound);
    component.ngOnInit();

    expect(toastSpy).toHaveBeenCalled();
  });
});
