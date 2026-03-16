import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MockService } from 'ng-mocks';
import { SearchTextPopupComponent } from './search-text-popup.component';

describe('SearchTextPopupComponent', () => {
  let fixture: ComponentFixture<SearchTextPopupComponent>;
  let component: SearchTextPopupComponent;
  const isSearchTextVisibleSignal = signal(false);

  const sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
    isSearchTextVisible: isSearchTextVisibleSignal,
    toggleSearchText: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SearchTextPopupComponent],
      providers: [{ provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade }],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchTextPopupComponent);
    component = fixture.componentInstance;
    component.containerElement = 'mep-toolbar-buttons button[data-test-id="canvasToolSearchText"]';
    fixture.detectChanges();
  });

  afterEach(() => {
    jest.clearAllMocks();
    isSearchTextVisibleSignal.set(false);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should close search text container when visible', () => {
    isSearchTextVisibleSignal.set(true);

    component.closeSearchTextContainer();

    expect(sharedGraphicalTakeoffFacade.toggleSearchText).toHaveBeenCalledTimes(1);
  });

  it('should not close search text container when hidden', () => {
    isSearchTextVisibleSignal.set(false);

    component.closeSearchTextContainer();

    expect(sharedGraphicalTakeoffFacade.toggleSearchText).not.toHaveBeenCalled();
  });
});
