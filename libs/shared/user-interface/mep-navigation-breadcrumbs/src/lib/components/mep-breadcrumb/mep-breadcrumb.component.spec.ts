import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { MepBreadcrumbComponent } from './mep-breadcrumb.component';
import { Router } from '@angular/router';

describe('NavigationBreadcrumbsComponent', () => {
  let component: MepBreadcrumbComponent;
  let fixture: ComponentFixture<MepBreadcrumbComponent>;

  beforeEach(
    waitForAsync(() => {
      const routerStub: Router = {
        navigate: () => { },
      } as any;
      TestBed.configureTestingModule({
        imports: [RouterTestingModule],
        declarations: [MepBreadcrumbComponent],
        providers: [{ provide: Router, useFactory: () => routerStub },
        provideZoneChangeDetection()
      ],
      }).compileComponents();
    })
  );

  beforeEach(() => {
    fixture = TestBed.createComponent(MepBreadcrumbComponent);
    component = fixture.componentInstance;
    MepBreadcrumbComponent;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should route to the provided path when specified', () => {
    const routerStub = TestBed.inject(Router);
    const routerSpy = jest.spyOn(routerStub, 'navigate');

    component.breadcrumbList = [{ name: 'test', path: '/test' }];
    component.itemClicked(0);

    expect(routerSpy).toHaveBeenCalledWith(['/test']);
  });

  it('should not route to the provided path when path is not specified', () => {
    const routerStub = TestBed.inject(Router);
    const routerSpy = jest.spyOn(routerStub, 'navigate');

    component.breadcrumbList = [{ name: 'test', path: '' }];
    component.itemClicked(0);

    expect(routerSpy).not.toHaveBeenCalled();
  });
});
