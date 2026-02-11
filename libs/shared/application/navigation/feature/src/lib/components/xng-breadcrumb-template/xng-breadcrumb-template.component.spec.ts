import { TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { Router } from '@angular/router';
import { XngBreadcrumbTemplateComponent } from './xng-breadcrumb-template.component';
import { MockService } from 'ng-mocks';

describe('XngBreadcrumbTemplateComponent', () => {
  let router: Router;

  beforeEach(() => {
    router = MockService(Router, {
      navigateByUrl: jest.fn().mockResolvedValue(true),
      navigate: jest.fn(),
    });
    TestBed.configureTestingModule({
      providers: [{ provide: Router, useValue: router },
        provideZoneChangeDetection()
      ],
      declarations: [XngBreadcrumbTemplateComponent],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should not display anything if there are no breadcrumbs', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [];
    fixture.detectChanges();
    const breadcrumbs = fixture.debugElement.query(By.css('span'));

    expect(breadcrumbs).toBeNull();
  });

  it('should display a list of breadcrumbs', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: null,
        path: '/projects',
        routeTranslationKey: 'projects',
      },
      {
        name: 'Project Name',
        path: 'projectId/estimates',
        routeTranslationKey: null,
      },
      {
        name: 'My estimate',
        path: null,
        routeTranslationKey: null,
      },
      {
        name: null,
        path: 'path',
        routeTranslationKey: 'takeoff',
      },
    ];
    fixture.detectChanges();

    const breadcrumbs = fixture.debugElement.queryAll(By.css('a'));

    expect(breadcrumbs.length).toEqual(component.breadCrumbs.length);
  });

  it('should display the breadcrumb.name', () => {
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'Projects',
        path: '/projects',
      },
    ];
    fixture.detectChanges();

    const breadcrumbText = fixture.debugElement.query(By.css('.breadcrumb')).nativeElement.textContent.trim();

    expect(breadcrumbText).toEqual(component.breadCrumbs[0].name);
  });

  it('breadcrumbNavigateTo should call router navigate if parentUrl is undefined', () => {
    const url = '/estimates';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;
    component.breadcrumbNavigateTo(url, undefined);

    expect(router.navigate).toHaveBeenCalledWith([url]);
  });

  it('breadcrumbNavigateTo should call router navigateByUrl and then navigate if parentUrl is defined', () => {
    const url = '/estimates';
    const parentUrl = '/parentUrl';
    const fixture = TestBed.createComponent(XngBreadcrumbTemplateComponent);
    const component = fixture.componentInstance;

    component.breadcrumbNavigateTo(url, parentUrl);

    return Promise.resolve().then(() => {
      expect(router.navigateByUrl).toHaveBeenCalledWith(parentUrl, { skipLocationChange: true });
      expect(router.navigate).toHaveBeenCalledWith([url]);
    });
  });
});
