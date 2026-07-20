import { APP_BASE_HREF, CommonModule } from '@angular/common';
import { provideZoneChangeDetection } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { MockService } from 'ng-mocks';
import { ReplaySubject } from 'rxjs';
import { BreadcrumbComponent } from './breadcrumb.component';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;
  let activatedRoute: ActivatedRoute;
  let activatedRoute_paramMap: any;

  beforeEach(() => {
    activatedRoute = MockService(ActivatedRoute);
    activatedRoute_paramMap = new ReplaySubject<ParamMap>();
    jest.spyOn(activatedRoute, 'paramMap', 'get').mockReturnValue(activatedRoute_paramMap);

    TestBed.configureTestingModule({
      declarations: [BreadcrumbComponent],
      imports: [CommonModule, RouterTestingModule],
      providers: [
        { provider: ActivatedRoute, useValue: activatedRoute },
        { provide: APP_BASE_HREF, useValue: '/' },
        provideZoneChangeDetection(),
      ],
    })
      .compileComponents()
      .then(() => {
        fixture = TestBed.createComponent(BreadcrumbComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
      });
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
