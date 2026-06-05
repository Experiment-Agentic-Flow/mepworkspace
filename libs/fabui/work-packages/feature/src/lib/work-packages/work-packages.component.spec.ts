import { ComponentFixture, TestBed } from '@angular/core/testing';
import { describe, expect, it, beforeEach, jest } from '@jest/globals';
import { Component, input } from '@angular/core';
import { MockService } from 'ng-mocks';
import { EMPTY } from 'rxjs';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { WorkPackagesFacade } from '@hcworkspace/fabui/work-packages/data-access';
import { WorkPackagesComponent } from './work-packages.component';
import { WorkPackagesGridComponent } from './work-packages-grid/work-packages-grid.component';

@Component({
  selector: 'fabui-work-packages-grid',
  standalone: true,
  template: '',
})
class MockWorkPackagesGridComponent {
  readonly showProjectColumn = input<boolean>(true);
}

describe('WorkPackagesComponent', () => {
  let fixture: ComponentFixture<WorkPackagesComponent>;
  let component: WorkPackagesComponent;
  let facadeMock: WorkPackagesFacade;

  const createComponent = () => {
    fixture = TestBed.createComponent(WorkPackagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  };

  beforeEach(async () => {
    jest.resetAllMocks();
    facadeMock = MockService(WorkPackagesFacade, {
      loading$: EMPTY,
      workPackages$: EMPTY,
      pagination$: EMPTY,
      error$: EMPTY,
    });

    await TestBed.configureTestingModule({
      imports: [
        WorkPackagesComponent,
        MockWorkPackagesGridComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            'en-US': {
              workPackages: {
                page: {
                  titleMain: 'Work Packages',
                  subtitle: 'Manage and prioritize fabrication work packages',
                  countSingular: 'work package',
                  countPlural: 'work packages',
                  newButton: 'New Work Package',
                  columnChooser: 'Choose Columns',
                },
                columns: {
                  packageId: 'Package ID',
                  project: 'Project',
                  status: 'Status',
                  workshop: 'Workshop',
                  workArea: 'Work Area',
                  dueDate: 'Due Date',
                  vdcDueDate: 'VDC Due Date',
                  fabricationStart: 'Fabrication Start',
                  progress: 'Progress',
                  materials: 'Materials',
                  quantity: 'Quantity',
                  tags: 'Tags',
                  description: 'Description',
                },
                emptyState: { title: 'No Work Packages', subtitle: 'Create one to get started.' },
              },
            },
          },
          translocoConfig: { availableLangs: ['en-US'], defaultLang: 'en-US', reRenderOnLangChange: true },
        }),
      ],
      providers: [{ provide: WorkPackagesFacade, useValue: facadeMock }],
    })
      .overrideComponent(WorkPackagesComponent, {
        remove: { imports: [WorkPackagesGridComponent] },
        add: { imports: [MockWorkPackagesGridComponent] },
      })
      .compileComponents();
  });

  it('should create when facade is provided', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should initialize wrapper component without runtime errors', () => {
    createComponent();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render title, subtitle and reusable grid component', async () => {
    createComponent();
    await fixture.whenStable();
    fixture.detectChanges();

    const title = fixture.nativeElement.querySelector('.work-packages-page__title') as HTMLElement;
    const subtitle = fixture.nativeElement.querySelector('.work-packages-page__subtitle') as HTMLElement;
    const grid = fixture.nativeElement.querySelector('fabui-work-packages-grid');

    expect(title?.textContent?.trim()).toBe('Work Packages');
    expect(subtitle?.textContent?.trim()).toBe('Manage and prioritize fabrication work packages');
    expect(grid).toBeTruthy();
  });
});

