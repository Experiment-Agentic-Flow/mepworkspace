import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { CrossReferenceListGridComponent } from './cross-reference-list-grid.component';
import { MockComponent, MockService } from 'ng-mocks';
import { Router } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { AlternateListGridComponent } from '../alternate-list-grid/alternate-list-grid.component';
import { MepBreadcrumbComponent } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';

describe('CrossReferenceListGridComponent', () => {
  let component: CrossReferenceListGridComponent;
  let fixture: ComponentFixture<CrossReferenceListGridComponent>;
  const routerStub = MockService(Router);

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      declarations: [
        CrossReferenceListGridComponent,
        MockComponent(AlternateListGridComponent),
        MockComponent(MepBreadcrumbComponent),
      ],
      providers: [{ provide: Router, useFactory: () => routerStub }, provideZoneChangeDetection()],
    }).compileComponents();

    fixture = TestBed.createComponent(CrossReferenceListGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
