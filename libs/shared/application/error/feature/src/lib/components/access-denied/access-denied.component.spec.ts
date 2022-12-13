import { AccessDeniedComponent } from './access-denied.component';
import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes } from '@angular/router';
import { Component } from '@angular/core';

@Component({ template: '' })
class FakeComponent {}

describe('AccessDeniedComponent', () => {
  let subject: AccessDeniedComponent;
  let fixture: ComponentFixture<AccessDeniedComponent>;

  beforeEach(waitForAsync(() => {
    const routes: Routes = [{ path: 'demo', component: FakeComponent }];

    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule],
      declarations: [AccessDeniedComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => {} }) },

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
});
