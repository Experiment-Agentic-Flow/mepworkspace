import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationBreadcrumbsComponent } from './navigation-breadcrumbs.component';
import { Router } from '@angular/router';

describe('NavigationBreadcrumbsComponent', () => {
  let component: NavigationBreadcrumbsComponent;
  let fixture: ComponentFixture<NavigationBreadcrumbsComponent>;
  const routerStub: Router = <any>{
    navigate: () => { }
  };

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [NavigationBreadcrumbsComponent],
      providers: [
        { provide: Router, useFactory: () => routerStub }
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NavigationBreadcrumbsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should route to the provided path', () => {
    const routerSpy = spyOn(routerStub, 'navigate');

    component.navigateToPath('test');

    expect(routerSpy).toHaveBeenCalledWith(['test']);
  });
});
