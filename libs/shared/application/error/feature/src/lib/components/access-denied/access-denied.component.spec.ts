import { MockService } from 'ng-mocks';
import { AccessDeniedComponent } from './access-denied.component';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes } from '@angular/router';
import { Component } from '@angular/core';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import { ReplaySubject } from 'rxjs';

@Component({ template: '' })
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
    spyOnProperty(activatedRoute, 'paramMap', 'get').and.returnValue(activatedRoute_paramMap);

    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule],
      declarations: [AccessDeniedComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => {} }) },
        {
          provide: ActivatedRoute,
          useValue: activatedRoute,
        },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AccessDeniedComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });
  it('should keep translocoScopeName = sharedError.accessDenied when scope param is not set', () => {
    activatedRoute_paramMap.next({
      get: () => '',
    } as Partial<ParamMap> as ParamMap);

    fixture = TestBed.createComponent(AccessDeniedComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.translocoScopeName).toEqual('sharedError.accessDenied');
  });

  it('should set translocoScopeName from route when scope param is set', () => {
    activatedRoute_paramMap.next({
      get: () => 'translocoScopeName',
    } as Partial<ParamMap> as ParamMap);

    fixture = TestBed.createComponent(AccessDeniedComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();

    expect(subject.translocoScopeName).toEqual('translocoScopeName');
  });
});
