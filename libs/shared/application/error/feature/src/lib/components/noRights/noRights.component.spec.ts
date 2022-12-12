import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';
import { NoRightsComponent } from './noRights.component';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { RouterTestingModule } from '@angular/router/testing';
import { Store } from '@ngrx/store';
import { Routes } from '@angular/router';
import { Component } from '@angular/core';

@Component({ template: '' })
class FakeComponent {}

describe('NoRightsComponent', () => {
  let subject: NoRightsComponent;
  let fixture: ComponentFixture<NoRightsComponent>;

  beforeEach(waitForAsync(() => {
    const routes: Routes = [{ path: 'demo', component: FakeComponent }];

    TestBed.configureTestingModule({
      imports: [RouterTestingModule.withRoutes(routes), TranslocoTestingModule],
      declarations: [NoRightsComponent, FakeComponent],
      providers: [
        { provide: Store, useFactory: () => ({ select: () => {} }) },

        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(NoRightsComponent);
    subject = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(subject).toBeTruthy();
  });
});
