import { ComponentFixture, TestBed } from '@angular/core/testing';
import { UploadsComponent } from './uploads.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { QuickAddsAssistantUploadsFacade } from '@hcworkspace/quick-adds-assistant/uploads/data-access';

describe('UploadsComponent', () => {
  let component: UploadsComponent;
  let fixture: ComponentFixture<UploadsComponent>;
  let storeStub: Partial<jest.Mocked<Store>>;
  let uoloadsFacade: jest.Mocked<QuickAddsAssistantUploadsFacade>;

  beforeEach(async () => {
    const uploadsFacadeStub = {
      reloadUploads: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [UploadsComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: QuickAddsAssistantUploadsFacade, useValue: uploadsFacadeStub },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    uoloadsFacade = TestBed.inject(QuickAddsAssistantUploadsFacade) as jest.Mocked<QuickAddsAssistantUploadsFacade>;
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(UploadsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call reloadUploads on reloadUploads()', () => {
    component.reloadUploads();
    expect(uoloadsFacade.reloadUploads).toHaveBeenCalled();
  });

  it('showToastNotificationChange should update showToastNotification to false', () => {
    component.showToastNotification = true;

    component.showToastNotificationChange(false);

    expect(component.showToastNotification).toBe(false);
  });

  it('setTotalResultCount should set totalResultCount', () => {
    const totalResultCount = 22;
    component.setTotalResultCount(totalResultCount);

    expect(component.totalResultCount).toBe(totalResultCount);
  });
});
