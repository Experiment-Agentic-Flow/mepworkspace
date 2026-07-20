import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FeedmeComponent } from './feedme.component';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Store } from '@ngrx/store';
import { BehaviorSubject, Subject } from 'rxjs';
import { MaterialsGptUploadsFacade, UploadsService } from '@hcworkspace/materials-gpt/feedme/data-access';
import { SidebarFacade } from '@hcworkspace/materials-gpt/shared/data-access';
import { ActivatedRoute } from '@angular/router';
import { MepAuthenticateFacade } from '@hcworkspace/shared-platform-mep-authenticate-data-access';
import { SidebarComponent } from '@hcworkspace/materials-gpt/shared/feature';
import { EmptyPageComponent } from '../../components/empty-page/empty-page.component';
import { RefreshUploadsComponent } from '../../components/refresh-uploads/refresh-uploads.component';
import { ToastComponent } from '../../components/toast/toast.component';
import { UploadDocumentsComponent } from '../../components/upload-documents/upload-documents.component';
import { CommonModule } from '@angular/common';
import { UploadsGridComponent } from '../../components/uploads-grid/uploads-grid.component';
import { SharedUserInterfaceMepSpinnerModule } from '@hcworkspace/shared/user-interface/mep-spinner';

class MepAuthenticateFacadeMock {
  userName$ = new BehaviorSubject<string>('Test User').asObservable();
}

describe('FeedmeComponent', () => {
  let component: FeedmeComponent;
  let fixture: ComponentFixture<FeedmeComponent>;
  let storeStub: Partial<jest.Mocked<Store<any>>>;
  let uploadsFacade: any;
  let uploadsService: any;
  let sidebarFacade: any;
  let toggleSidebarSubject: import('rxjs').Subject<boolean>;
  let threads$: Subject<boolean>;
  let openThread$: Subject<boolean>;

  beforeEach(async () => {
    const { Subject, of } = await import('rxjs');
    toggleSidebarSubject = new Subject<boolean>();
    threads$ = new Subject<boolean>();
    openThread$ = new Subject<boolean>();

    uploadsFacade = {
      reloadFileUploadsGrid: jest.fn(),
      reloadResultUploadsGrid: jest.fn(),
      clearFileUploaded: jest.fn(),
      clearFileUploads: jest.fn(),
      getGridDataSource: jest.fn(),
      resetUploadsGridSearch: jest.fn(),
      toggleUploadsGridSearch$: of(false),
      toggleUploadsGridSearch: jest.fn(),
      previewFile$: of(null),
    };

    uploadsService = {
      downloadFile: jest.fn(),
    };

    sidebarFacade = {
      toggleSidebar$: toggleSidebarSubject.asObservable(),
      loadThreads: jest.fn(),
      threads$: threads$.asObservable(),
      openThread$: openThread$.asObservable(),
    };

    storeStub = {
      select: jest.fn().mockReturnValue(of(true)),
    };

    await TestBed.configureTestingModule({
      imports: [
        FeedmeComponent,
        UploadDocumentsComponent,
        CommonModule,
        UploadsGridComponent,
        SharedUserInterfaceMepSpinnerModule,
        EmptyPageComponent,
        RefreshUploadsComponent,
        ToastComponent,
        SidebarComponent,
      ],
      providers: [
        { provide: Store, useFactory: () => storeStub },
        { provide: MaterialsGptUploadsFacade, useValue: uploadsFacade },
        { provide: UploadsService, useValue: uploadsService },
        { provide: SidebarFacade, useValue: sidebarFacade },
        { provide: ActivatedRoute, useValue: {} },
        { provide: MepAuthenticateFacade, useClass: MepAuthenticateFacadeMock },
        provideZoneChangeDetection(),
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

  it('setTotalResultCount should set totalResultCount and loading to false', () => {
    const totalResultCount = 22;
    component.loading = true;
    component.setTotalResultCount(totalResultCount);
    expect(component.totalResultCount).toBe(totalResultCount);
    expect(component.loading).toBe(false);
  });

  it('setHasDocumentTypeFilter should update hasDocumentTypeFilter', () => {
    component.hasDocumentTypeFilter = false;
    component.setHasDocumentTypeFilter(true);
    expect(component.hasDocumentTypeFilter).toBe(true);

    component.setHasDocumentTypeFilter(false);
    expect(component.hasDocumentTypeFilter).toBe(false);
  });

  it('should update isMiniSidebar when sidebarFacade emits true', () => {
    component.isMiniSidebar = false;
    component['subscribeToToggleSidebar']();
    toggleSidebarSubject.next(true);
    expect(component.isMiniSidebar).toBe(true);
  });

  it('should toggle searchEnabled and call uploadsFacade.toggleUploadsGridSearch', () => {
    component.searchEnabled = false;
    component.toggleSearch();
    expect(component.searchEnabled).toBe(true);
    expect(uploadsFacade.toggleUploadsGridSearch).toHaveBeenCalled();
    component.toggleSearch();
    expect(component.searchEnabled).toBe(false);
    expect(uploadsFacade.toggleUploadsGridSearch).toHaveBeenCalledTimes(2);
  });
});
