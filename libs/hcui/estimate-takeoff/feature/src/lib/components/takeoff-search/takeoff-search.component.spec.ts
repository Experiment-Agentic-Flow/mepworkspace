import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { TakeoffSearchComponent } from './takeoff-search.component';
import { EMPTY } from 'rxjs';
import { HcuiEstimateTakeoffUiModule } from '@hcworkspace/hcui/estimate-takeoff/ui';
import { ContentSearchService, SharedContentSearchTestDoublesModule } from '@hcworkspace/shared/content-search/feature';
import { StateService } from '@hcworkspace/hcui/estimate-takeoff/data-access';

describe('TakeoffSearchComponent', () => {
  let component: TakeoffSearchComponent;
  let fixture: ComponentFixture<TakeoffSearchComponent>;

  beforeEach(async(() => {
    const providerFactoryStub = {
      contentProviders$: EMPTY
    };

    const contentSearchServiceStub = {
      addContentProvider() {}
    };

    TestBed.configureTestingModule({
      imports: [SharedContentSearchTestDoublesModule, HcuiEstimateTakeoffUiModule],
      declarations: [TakeoffSearchComponent],
      providers: [
        { provide: ContentSearchService, useFactory: () => contentSearchServiceStub },
        { provide: StateService, useFactory: () => providerFactoryStub }
      ]
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TakeoffSearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
