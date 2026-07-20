import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { Router } from '@angular/router';
import { HomeBreadcrumbComponent } from './home-breadcrumb.component';

describe('HomeBreadcrumbComponent', () => {
  let component: HomeBreadcrumbComponent;
  let fixture: ComponentFixture<HomeBreadcrumbComponent>;
  let router: Router;

  beforeEach(async () => {
    const routerStub = {
      navigate: jest.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [],
      declarations: [HomeBreadcrumbComponent],
      providers: [
        {
          provide: Router,
          useValue: routerStub,
        },
        provideZoneChangeDetection(),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeBreadcrumbComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should navigate to homepage when navigateToHomePage is called', () => {
    const navigateSpy = jest.spyOn(router, 'navigate');
    component.navigateToHomePage();
    expect(navigateSpy).toHaveBeenCalledWith(['/homepage']);
  });
});
