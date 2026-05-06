import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach } from '@jest/globals';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { WorkPackagesComponent } from './work-packages.component';

describe('WorkPackagesComponent', () => {
  let fixture: ComponentFixture<WorkPackagesComponent>;
  let component: WorkPackagesComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        WorkPackagesComponent,
        TranslocoTestingModule.forRoot({
          langs: { 'en-US': { workPackages: { page: { titleMain: 'Work Packages' } } } },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
            reRenderOnLangChange: true,
          },
        }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPackagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render work packages title element', () => {
    const title = fixture.nativeElement.querySelector('.work-packages-page__title');
    expect(title).toBeTruthy();
  });
});
