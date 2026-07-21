import { TestBed, ComponentFixture } from '@angular/core/testing';
import { Router, NavigationEnd } from '@angular/router';
import { Renderer2, ElementRef, CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { NavbarIconComponent } from './navbar-icon.component';
import { of } from 'rxjs';
import { DxTooltipModule } from 'devextreme-angular';

class MockRouter {
  url = '/support/connect-applications';
  events = of(new NavigationEnd(0, '/support/connect-applications', '/support/connect-applications'));
  navigate = jest.fn();
}

describe('NavbarIconComponent', () => {
  let component: NavbarIconComponent;
  let fixture: ComponentFixture<NavbarIconComponent>;
  let router: MockRouter;

  const elementRefMock = {
    nativeElement: {
      querySelector: jest.fn().mockReturnValue({
        classList: {
          add: jest.fn(),
          remove: jest.fn(),
        },
      }),
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavbarIconComponent],
      imports: [DxTooltipModule],
      providers: [
        { provide: Router, useClass: MockRouter },
        { provide: ElementRef, useValue: elementRefMock },
        Renderer2,
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(NavbarIconComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router) as unknown as MockRouter;
    fixture.detectChanges();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should update active state on route change', () => {
    router.url = '/another-route';
    router.events = of(new NavigationEnd(0, '/another-route', '/another-route'));
    component.ngAfterViewInit();
    fixture.detectChanges();

    expect(component.isActive).toBe(false);
  });

  it('should navigate to the correct route on icon click', () => {
    component.onNavbarIconClick();
    expect(router.navigate).toHaveBeenCalledWith(['/support/connect-applications']);
  });
});
