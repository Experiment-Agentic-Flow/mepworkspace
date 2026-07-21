import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ToolbarComponent } from './toolbar.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ICON_PATHS, TOGGLE_TEXT } from '@hcworkspace/vendorweb3d/search/model';
import { of } from 'rxjs';
import { SearchViewModes } from '@hcworkspace/vendorweb3d/shared/model';
import { SearchControlService } from '@hcworkspace/vendorweb3d/shared/feature';

describe('ToolbarComponent', () => {
  let component: ToolbarComponent;
  let fixture: ComponentFixture<ToolbarComponent>;
  let searchFacade: Vendorweb3dSearchFacade;
  let mockActivatedRoute: Partial<ActivatedRoute>;
  let mockSearchControlService: Partial<SearchControlService>;

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      toggleTreeView$: of(true),
      toggleTreeView: jest.fn(),
    });

    const routerStub = {
      navigate: jest.fn(),
    };

    mockActivatedRoute = {
      queryParams: of({ showCategories: true }),
    };

    mockSearchControlService = {
      setIgnoreToggle: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [ToolbarComponent],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => searchFacadeStub,
        },
        {
          provide: Router,
          useValue: routerStub,
        },
        {
          provide: ActivatedRoute,
          useValue: mockActivatedRoute,
        },
        { provide: SearchControlService, useValue: mockSearchControlService },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ToolbarComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleTreeView on toggleButton', () => {
    component.toggleButton();
    expect(searchFacade.toggleTreeView).toHaveBeenCalledWith(false);
  });

  it('should toggle isToggled state on toggleButton', () => {
    expect(component.isToggled).toBe(true);
    component.toggleButton();
    expect(component.isToggled).toBe(false);
    component.toggleButton();
    expect(component.isToggled).toBe(true);
  });

  it('should set initial icon and text on ngOnInit', () => {
    component.ngOnInit();
    expect(component.icon).toBe(ICON_PATHS.toggled);
    expect(component.text).toBe(TOGGLE_TEXT.toggled);
  });

  it('should update icon and text when toggled', () => {
    component.ngOnInit();
    expect(component.icon).toBe(ICON_PATHS.toggled);
    expect(component.text).toBe(TOGGLE_TEXT.toggled);

    component.toggleButton();
    expect(component.icon).toBe(ICON_PATHS.untoggled);
    expect(component.text).toBe(TOGGLE_TEXT.untoggled);

    component.toggleButton();
    expect(component.icon).toBe(ICON_PATHS.toggled);
    expect(component.text).toBe(TOGGLE_TEXT.toggled);
  });

  it('should set setIgnoreToggle false', () => {
    mockActivatedRoute.queryParams = of({ mode: SearchViewModes.TreeView });
    component.isToggled = true;
    component.ngOnInit();
    component.toggleButton();
    expect(mockSearchControlService.setIgnoreToggle).toHaveBeenCalledWith(false);
  });
});
