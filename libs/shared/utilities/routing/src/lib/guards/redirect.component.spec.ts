import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MockService } from 'ng-mocks';
import { EMPTY, Subject } from 'rxjs';
import { RedirectComponent } from './redirect.component';

describe('RedirectGuard', () => {
  let component: RedirectComponent;
  let fixture: ComponentFixture<RedirectComponent>;
  let activatedRoute: ActivatedRoute;

  beforeEach(async () => {
    activatedRoute = MockService(ActivatedRoute, {
      params: EMPTY,
    });

    await TestBed.configureTestingModule({
      providers: [{ provide: ActivatedRoute, useValue: activatedRoute },
        provideZoneChangeDetection()
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(RedirectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should set valid external url parameter of route into window.location.href', async () => {
    const route = { externalUrl: 'valid-url' };
    const activatedRoute$ = new Subject<{ externalUrl: string }>();
    activatedRoute.params = activatedRoute$;

    createComponent();
    component.window = <any>{
      location: {
        _href: 'default-url',
        get href() {
          return this._href;
        },
        set href(value: string) {
          this._href = value;
        },
      },
    };

    activatedRoute$.next(route);

    expect(component.window.location.href).toEqual('valid-url');
  });
});
