import { MockService } from 'ng-mocks';
import { AccessDeniedComponent } from './access-denied.component';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes } from '@angular/router';
import { Component, provideZoneChangeDetection, ChangeDetectionStrategy } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ReplaySubject } from 'rxjs';

@Component({
  template: '',
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
class FakeComponent {}

describe('AccessDeniedComponent', () => {
  let subject: AccessDeniedComponent;
  let fixture: ComponentFixture<AccessDeniedComponent>;
  let activatedRoute_paramMap: ReplaySubject<ParamMap>;
  let activatedRoute: ActivatedRoute;

  beforeEach(waitForAsync(() => {
    const routes: Routes = [{ path: 'demo', component: FakeComponent }];
    activatedRoute = MockService(ActivatedRoute);
    activatedRoute_paramMap = new ReplaySubject<ParamMap>();
    jest.spyOn(activatedRoute, 'paramMap', 'get').mockReturnValue(activatedRoute_paramMap);

    TestBed.configureTestingModule({
      imports: [
        RouterTestingModule.withRoutes(routes),
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [AccessDeniedComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => {} }) },
        {
          provide: ActivatedRoute,
          useValue: activatedRoute,
        },
        provideZoneChangeDetection(),
      ],
    }).compileComponents();
  }));

  function initComponent() {
    fixture = TestBed.createComponent(AccessDeniedComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    initComponent();

    expect(subject).toBeTruthy();
  });
  it('should keep translocoScopeName = sharedError.accessDenied when scope param is not set', () => {
    activatedRoute_paramMap.next({
      get: () => '',
    } as Partial<ParamMap> as ParamMap);

    initComponent();

    expect(subject.translocoScopeName).toEqual('sharedError.accessDenied');
  });

  it('should set translocoScopeName from route when scope param is set', () => {
    activatedRoute_paramMap.next({
      get: () => 'translocoScopeName',
    } as Partial<ParamMap> as ParamMap);

    initComponent();

    expect(subject.translocoScopeName).toEqual('translocoScopeName');
  });
});
