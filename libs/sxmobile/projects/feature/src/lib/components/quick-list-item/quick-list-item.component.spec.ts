import { ComponentFixture, TestBed } from '@angular/core/testing';
import { QuickListItemComponent } from './quick-list-item.component';
import { SxmobileProjectsFacade } from '@hcworkspace/sxmobile/projects/data-access';
import { EMPTY } from 'rxjs';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('QuickListItemComponent', () => {
  let component: QuickListItemComponent;
  let fixture: ComponentFixture<QuickListItemComponent>;
  const projectsFacadeStub = MockService(SxmobileProjectsFacade, {
    selectedPurchaseList$: EMPTY,
    selectedProject$: EMPTY,
    projectBreadcrumbs$: EMPTY,
    selectedPresetListsIndustry$: EMPTY,
    presetListsIndustries$: EMPTY,
    setProjectBreadcrumbs: jest.fn(),
    projectBreadcrumbsChanged: jest.fn(),
    setSelectedProduct: jest.fn,
    allUserProjectsItems$: EMPTY,
    getQuickLists$: EMPTY
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [QuickListItemComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        {
          provide: SxmobileProjectsFacade,
          useFactory: () => projectsFacadeStub
        }]
    }).compileComponents();

    fixture = TestBed.createComponent(QuickListItemComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
