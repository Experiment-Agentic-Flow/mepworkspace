import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { MockComponent } from 'ng-mocks';
import { AppMenuComponent } from '../app-menu/app-menu.component';
import { CustomBreadComponent } from './custom-bread.component';

describe('CustomBreadComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      declarations: [CustomBreadComponent, MockComponent(AppMenuComponent)],
      providers: [{ provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }],
    }).compileComponents();
  });

  it('should create', () => {
    const fixture = TestBed.createComponent(CustomBreadComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component).toBeTruthy();
  });

  it('should translate projects if there are any breadcrumbs', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate')
      .withArgs('leftNavigation.projects')
      .and.returnValue('ProjectsEnGb');

    const fixture = TestBed.createComponent(CustomBreadComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [
      {
        name: 'ProjectsEnUs',
        path: '/projects',
      },
    ];
    fixture.detectChanges();

    expect(component.breadCrumbs[0].name).toEqual('ProjectsEnGb');
    expect(translateSpy).toHaveBeenCalledTimes(1);
  });

  it('should not translate projects if there are no breadcrumbs', () => {
    const translocoService = TestBed.inject(TranslocoService);
    const translateSpy = spyOn(translocoService, 'translate')
      .withArgs('leftNavigation.projects')
      .and.returnValue('ProjectsEnGb');

    const fixture = TestBed.createComponent(CustomBreadComponent);
    const component = fixture.componentInstance;
    component.breadCrumbs = [];
    fixture.detectChanges();

    expect(translateSpy).toHaveBeenCalledTimes(0);
  });
});
