import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';
import { ProjectListStatsComponent } from './project-list-stats.component';
import { ProjectsFacade } from '@hcworkspace/fabui/projects/data-access';

describe('ProjectListStatsComponent', () => {
  let component: ProjectListStatsComponent;
  let fixture: ComponentFixture<ProjectListStatsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProjectListStatsComponent,
        RouterTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection(),
        {
          provide: ProjectsFacade,
          useValue: {
            totalProjectCount$: of(0),
            totalAssembliesCount$: of(0),
            totalActiveProjects$: of(0),
            totalAvgCompletion$: of(0),
          },
        },
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    TestBed.overrideComponent(ProjectListStatsComponent, {
      set: { schemas: [NO_ERRORS_SCHEMA] },
    });

    fixture = TestBed.createComponent(ProjectListStatsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
