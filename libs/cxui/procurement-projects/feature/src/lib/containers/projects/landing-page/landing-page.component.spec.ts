import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { LandingPageComponent } from './landing-page.component';
import { MockComponent } from 'ng-mocks/dist/lib/mock-component/mock-component';
import { ProjectDetailsComponent } from '../../../components/project-details/project-details.component';
import { CardComponent } from '../../../components/card/card.component';

describe('LandingPageComponent', () => {
  let component: LandingPageComponent;
  let fixture: ComponentFixture<LandingPageComponent>;

  beforeEach(async () => {
    const activatedRouteMock = <any>{
      paramMap: of({
        get() {},
      }),
    };

    TestBed.configureTestingModule({
      declarations: [LandingPageComponent, MockComponent(ProjectDetailsComponent), MockComponent(CardComponent)],
      providers: [{ provide: ActivatedRoute, useValue: activatedRouteMock }],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(LandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should get paramMap from route', () => {
    const activatedRouteSub = <any>TestBed.inject(ActivatedRoute);
    activatedRouteSub.paramMap = <any>of({
      get(param) {
        return 'test';
      },
    });

    fixture = TestBed.createComponent(LandingPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    expect(component.projectId).toBe('test');
  });
});
