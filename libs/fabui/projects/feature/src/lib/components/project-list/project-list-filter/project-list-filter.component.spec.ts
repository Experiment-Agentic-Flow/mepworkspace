import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CUSTOM_ELEMENTS_SCHEMA, provideZoneChangeDetection } from '@angular/core';
import { RouterTestingModule } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { ProjectListFilterComponent } from './project-list-filter.component';

describe('ProjectListFilterComponent', () => {
	let component: ProjectListFilterComponent;
	let fixture: ComponentFixture<ProjectListFilterComponent>;

	beforeEach(async () => {
		await TestBed.configureTestingModule({
			imports: [
				ProjectListFilterComponent,
				RouterTestingModule,
				TranslocoTestingModule.forRoot({
					langs: { en: {} },
					translocoConfig: {
						availableLangs: ['en'],
						defaultLang: 'en',
					},
				}),
			],
			providers: [provideZoneChangeDetection()],
			schemas: [CUSTOM_ELEMENTS_SCHEMA],
		}).compileComponents();

		fixture = TestBed.createComponent(ProjectListFilterComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it('should create', () => {
		expect(component).toBeTruthy();
	});
});
