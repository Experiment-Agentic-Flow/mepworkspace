import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TreeSwitcherComponent } from './tree-switcher.component';
import { Vendorweb3dSearchFacade } from '@hcworkspace/vendorweb3d/search/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

describe('TreeSwitcherComponent', () => {
  let component: TreeSwitcherComponent;
  let fixture: ComponentFixture<TreeSwitcherComponent>;
  let searchFacade: Vendorweb3dSearchFacade;

  beforeEach(async () => {
    const searchFacadeStub = MockService(Vendorweb3dSearchFacade, {
      searchBreadcrumbs$: EMPTY,
      toggleTreeView: jest.fn()
    });

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [TreeSwitcherComponent],
      providers: [
        {
          provide: Vendorweb3dSearchFacade,
          useFactory: () => searchFacadeStub,
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    })
    .compileComponents();

    fixture = TestBed.createComponent(TreeSwitcherComponent);
    component = fixture.componentInstance;
    searchFacade = TestBed.inject(Vendorweb3dSearchFacade);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call toggleTreeView on switchClick', () => {
    const event = true;
    component.switchClick(event);

    expect(searchFacade.toggleTreeView).toHaveBeenCalledWith(event);
  });
});
