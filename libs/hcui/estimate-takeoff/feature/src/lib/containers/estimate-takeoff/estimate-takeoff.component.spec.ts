import { HttpClientTestingModule } from '@angular/common/http/testing';
import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { UiCommonTestDoublesModule } from '@hcworkspace/ui-common';
import { EstimateTakeoffComponent } from './estimate-takeoff.component';
import { RouterTestingModule } from '@angular/router/testing';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { EMPTY } from 'rxjs';
import { ContentProviderFactory } from '@hcworkspace/takeoff';
import { ContentSearchService } from '@hcworkspace/shared/content-search/feature';

describe('EstimateTakeoffComponent', () => {
  let component: EstimateTakeoffComponent;
  let fixture: ComponentFixture<EstimateTakeoffComponent>;

  beforeEach(async(() => {
    const providerFactoryStub = {
      getContentProvider(){ return EMPTY; }
    };
    const contentSearchServiceStub = {
      addContentProvider() {}
    };
    TestBed.configureTestingModule({
      imports: [UiCommonTestDoublesModule, RouterTestingModule, HcuiEstimateTakeoffUiModule, HttpClientTestingModule],
      declarations: [EstimateTakeoffComponent],
      providers: [
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: ContentProviderFactory, useFactory: () => providerFactoryStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EstimateTakeoffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
