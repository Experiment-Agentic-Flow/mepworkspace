import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { NavigationBreadcrumbsComponent } from './navigation-breadcrumbs.component';
import { Router } from '@angular/router';

describe('NavigationBreadcrumbsComponent', () => {
  let component: NavigationBreadcrumbsComponent;
  let fixture: ComponentFixture<NavigationBreadcrumbsComponent>;
  const routerStub: Router = <any>{
    navigate: () => { }
  };

  beforeEach(waitForAsync(() => {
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

  it('should route to the provided path when specified', () => {
    const routerSpy = spyOn(routerStub, 'navigate');

    component.breadcrumbList = [{ name: 'test', path: '/test' }]
    component.itemClicked(0);

    expect(routerSpy).toHaveBeenCalledWith(['/test']);
  });

  it('should not route to the provided path when path is not specified', () => {
    const routerSpy = spyOn(routerStub, 'navigate');

    component.breadcrumbList = [{ name: 'test', path: '' }]
    component.itemClicked(0);

    expect(routerSpy).not.toHaveBeenCalled();
  });
});
