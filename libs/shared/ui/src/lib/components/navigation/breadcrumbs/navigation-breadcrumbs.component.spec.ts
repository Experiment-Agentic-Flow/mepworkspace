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

  it('should handle mouse enter event for ellipsis', () => {
    spyOn(document, 'getElementById').and.returnValue(<any>{ style: {}, parentElement: { offsetLeft: 0, offsetTop: 0 } });

    component.onMouseEnterEllipsis();

    expect(document.getElementById).toHaveBeenCalledTimes(1);
  });
});
