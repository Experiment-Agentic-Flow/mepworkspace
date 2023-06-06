import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { PublicService } from '../../../../../src/app/services/public.service';
import { MockPublicService } from '../../../../../src/testing/mocks/mock-public.service';
import { BpmComponent } from '../bpm/bpm.component';
import { GcComponent } from '../gc/gc.component';
import { VideoIntroComponent } from './video-intro.component';
import { LogoutReasons } from '../../../home/models/logout-reasons';

describe('VideoIntroComponent', () => {
  let component: VideoIntroComponent;
  let fixture: ComponentFixture<VideoIntroComponent>;
  const mockPublicService = new MockPublicService();

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VideoIntroComponent, BpmComponent, GcComponent],
      imports: [RouterTestingModule],
      providers: [
        { provide: PublicService, useValue: mockPublicService }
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
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    component.showManufacturerFeature();
    expect(manfSpy).toHaveBeenCalledWith(true);
    expect(contSpy).toHaveBeenCalledWith(false);
  });

  it('should set the proper values in the component when the manf feature is displayed', async () => {
    component.showManufacturerFeature();
    expect(component.showManufacturerFeatureFlag).toEqual(true);
    expect(component.showContractorFeatureFlag).toEqual(false);
  });

  it('should set the proper values in the state service when the dist feature is displayed', async () => {
    const manfSpy = spyOn(mockPublicService, 'setShowManufacturerFeature');
    const contSpy = spyOn(mockPublicService, 'setShowContractorFeature');
    component.showContractorFeature();
    expect(manfSpy).toHaveBeenCalledWith(false);
    expect(contSpy).toHaveBeenCalledWith(true);
  });

  it('should set the proper values in the component when the dist feature is displayed', async () => {
    component.showContractorFeature();
    expect(component.showManufacturerFeatureFlag).toEqual(false);
    expect(component.showContractorFeatureFlag).toEqual(true);
  });

  it('should open an error toast a logaout reason is present in session storage ', async () => {
    const toastSpy = spyOn(component.toastService, 'error');
    sessionStorage.setItem(LogoutReasons.logoutReason, LogoutReasons.userNotFound);
    component.ngOnInit();

    expect(toastSpy).toHaveBeenCalled();
  });
});
