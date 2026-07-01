import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { DrawingsPageToolbarSortComponent } from './drawings-page-toolbar.sort.component';

describe('DrawingsSortDropdownComponent', () => {
  let component: DrawingsPageToolbarSortComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarSortComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    jest.resetAllMocks();
    const activeSort = signal<
      {
        sortBy: keyof Drawing;
        sortOrder: 'asc' | 'desc';
      }[]
    >([
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ]);
    drawingsFacade = MockService(DrawingsFacade, {
      activeSort,
      sortDrawings: jest.fn((sortOptions) => {
        activeSort.set(sortOptions);
      }),
    });

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarSortComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [{ provide: DrawingsFacade, useValue: drawingsFacade }],
    }).compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarSortComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should select the matching option when active sort matches a dropdown option', () => {
    drawingsFacade.activeSort = signal([
      { sortBy: 'createdDate', sortOrder: 'desc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ] as {
      sortBy: keyof Drawing;
      sortOrder: 'asc' | 'desc';
    }[]);

    const subject = createComponent();

    expect(subject.selectedOption().key).toBe('uploadedMostRecentFirst');
    expect(fixture.nativeElement.querySelector('ng-select')).toBeTruthy();
  });

  it('should dispatch the selected sort when the dropdown value changes', () => {
    const subject = createComponent();

    subject.onSelectChange(subject.options.find((option) => option.key === 'status'));

    expect(drawingsFacade.sortDrawings).toHaveBeenCalledWith([
      { sortBy: 'status', sortOrder: 'asc' },
      { sortBy: 'numberText', sortOrder: 'asc' },
      { sortBy: 'name', sortOrder: 'asc' },
    ]);
  });

  describe('sortLabelIcon', () => {
    it('should return sort-down icon when selected option is ascending', () => {
      const subject = createComponent();
      subject.onSelectChange(subject.options.find((option) => option.key === 'numberText'));
      expect(subject.sortLabelIcon()).toBe('assets/estimation/images/sort-down.svg');
    });

    it('should return sort-up icon when selected option is descending', () => {
      const subject = createComponent();
      subject.onSelectChange(subject.options.find((option) => option.key === 'uploadedMostRecentFirst'));
      expect(subject.sortLabelIcon()).toBe('assets/estimation/images/sort-up.svg');
    });
  });
});
