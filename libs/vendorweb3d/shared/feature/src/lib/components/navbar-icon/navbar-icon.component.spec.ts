import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, NavigationEnd } from '@angular/router';
import { Renderer2, ElementRef } from '@angular/core';
import { NavbarIconComponent } from './navbar-icon.component';
import { of } from 'rxjs';

class MockRouter {
  url = '/support/connect-applications';
  events = of(new NavigationEnd(0, '/support/connect-applications', '/support/connect-applications'));
  navigate = jest.fn();
}

class MockElementRef extends ElementRef {
  constructor() {
    super(null);
    this.nativeElement = {
      querySelector: jest.fn(),
    };
  }
}

class MockRenderer2 {
  addClass = jest.fn();
  removeClass = jest.fn();
}

describe('NavbarIconComponent', () => {
  let component: NavbarIconComponent;
  let fixture: ComponentFixture<NavbarIconComponent>;
  let router: MockRouter;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [NavbarIconComponent],
      providers: [
        { provide: Router, useClass: MockRouter },
        { provide: ElementRef, useClass: MockElementRef },
        { provide: Renderer2, useClass: MockRenderer2 },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(NavbarIconComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router) as unknown as MockRouter;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set isActive to true if the current URL is /support/connect-applications', () => {
    component.ngOnInit();
    expect(component.isActive).toBe(true);
  });

  it('should update class on initialization', () => {
    jest.spyOn(component, 'updateClass');
    component.ngOnInit();
    expect(component.updateClass).toHaveBeenCalled();
  });

  it('should navigate to /support/connect-applications on icon click', () => {
    component.onNavbarIconCLick();
    expect(router.navigate).toHaveBeenCalledWith(['/support/connect-applications']);
  });
});
