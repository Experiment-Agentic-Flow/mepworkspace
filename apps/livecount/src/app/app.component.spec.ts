import { MockComponent } from 'ng-mocks';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { storeStub } from 'apps/livecount/stubs/angularStubs';
import { TestBed } from '@angular/core/testing';

import { AppComponent } from './app.component';
import { NavHeaderComponent } from './nav-header/nav-header.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterTestingModule],
      declarations: [AppComponent, MockComponent(NavHeaderComponent)],
      providers: [{ provide: Store, useFactory: () => storeStub }],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it(`should have as title 'livecount'`, () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app.title).toEqual('livecount');
  });

  it('should render title', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const compiled = fixture.nativeElement;
    expect(compiled.querySelector('h1').textContent).toContain('Welcome to livecount!');
  });
});
