import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeedmeComponent } from './feedme.component';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { Store } from '@ngrx/store';
import { of } from 'rxjs';
import { MaterialsGptUploadsFacade, UploadsService } from '@hcworkspace/materials-gpt/feedme/data-access';

describe('FeedmeComponent', () => {
  let component: FeedmeComponent;
  let fixture: ComponentFixture<FeedmeComponent>;
  let storeStub: Partial<jest.Mocked<Store<any>>>;
  let uploadsFacade: any;
  let uploadsService: any;

  beforeEach(async () => {
    uploadsFacade = {
      reloadFileUploadsGrid: jest.fn(),
      reloadResultUploadsGrid: jest.fn(),
      clearFileUploaded: jest.fn(),
    };

    uploadsService = {
      downloadFile: jest.fn(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      declarations: [FeedmeComponent],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: MaterialsGptUploadsFacade, useValue: uploadsFacade },
        { provide: UploadsService, useValue: uploadsService },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(FeedmeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });


  it('should call reloadFileUploadsGrid', () => {
    component.reloadUploads();
    expect(uploadsFacade.reloadFileUploadsGrid).toHaveBeenCalled();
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
