import { ComponentFixture, TestBed } from '@angular/core/testing';
import { APP_BASE_HREF, CommonModule } from '@angular/common';
import { ActivatedRoute, ParamMap } from '@angular/router';
import { MockService } from 'ng-mocks';
import { BreadcrumbComponent } from './breadcrumb.component';
import { ReplaySubject, of } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';

describe('BreadcrumbComponent', () => {
  let component: BreadcrumbComponent;
  let fixture: ComponentFixture<BreadcrumbComponent>;
  let activatedRoute: ActivatedRoute;
  let activatedRoute_paramMap: any;

  beforeEach(async () => {
    activatedRoute = MockService(ActivatedRoute);
    activatedRoute_paramMap = new ReplaySubject<ParamMap>();
    spyOnProperty(activatedRoute, 'paramMap', 'get').and.returnValue(activatedRoute_paramMap);
  
    await TestBed.configureTestingModule({
      declarations: [BreadcrumbComponent],
      imports: [CommonModule, RouterTestingModule],
      providers: [
        { provider: ActivatedRoute, useValue: activatedRoute },
        { provide: APP_BASE_HREF, useValue: '/' }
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
