import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { MockService } from 'ng-mocks';
import { SearchTextPopupComponent } from './search-text-popup.component';

describe('SearchTextPopupComponent', () => {
  let fixture: ComponentFixture<SearchTextPopupComponent>;
  let component: SearchTextPopupComponent;
  const isSearchTextVisibleSignal = signal(false);

  const sharedGraphicalTakeoffApi = MockService(SharedGraphicalTakeoffApi, {
    isSearchTextVisible: isSearchTextVisibleSignal,
    toggleSearchText: jest.fn(),
  });

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SearchTextPopupComponent],
      providers: [{ provide: SharedGraphicalTakeoffApi, useValue: sharedGraphicalTakeoffApi }],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchTextPopupComponent);
    component = fixture.componentInstance;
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

    expect(sharedGraphicalTakeoffApi.toggleSearchText).toHaveBeenCalledTimes(1);
  });

  it('should not close search text container when hidden', () => {
    isSearchTextVisibleSignal.set(false);

    component.closeSearchTextContainer();

    expect(sharedGraphicalTakeoffApi.toggleSearchText).not.toHaveBeenCalled();
  });
});
