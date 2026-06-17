import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { IconButtonComponent } from '@hcworkspace/shared/estimating/user-interface/icon-button';
import { TranslocoPipe, TranslocoTestingModule } from '@jsverse/transloco';
import { DxPopupModule } from 'devextreme-angular';
import { MockComponent, MockModule, MockService, ngMocks } from 'ng-mocks';
import { AutomateSearchCategoryComponent } from '../../../automate-search-category/automate-search-category.component';
import { DrawingsPageToolbarAiComponent } from './drawings-page-toolbar.ai.component';

describe('DrawingsPageToolbarAiComponent', () => {
  let component: DrawingsPageToolbarAiComponent;
  let fixture: ComponentFixture<DrawingsPageToolbarAiComponent>;
  let selectedDrawingIds: WritableSignal<Set<string>>;
  let allActiveDrawings: WritableSignal<Drawing[]>;

  beforeEach(async () => {
    jest.resetAllMocks();
    selectedDrawingIds = signal(new Set<string>());
    allActiveDrawings = signal([{ id: 'digital-1', pngPath: 'drawing.png' }, { id: 'no-drawing-1' }] as Drawing[]);

    await TestBed.configureTestingModule({
      imports: [
        DrawingsPageToolbarAiComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
      providers: [
        {
          provide: DrawingsFacade,
          useValue: MockService(DrawingsFacade, { selectedDrawingIds, allActiveDrawings }),
        },
      ],
    })
      .overrideComponent(DrawingsPageToolbarAiComponent, {
        set: {
          imports: [
            IconButtonComponent,
            MockModule(DxPopupModule),
            MockComponent(AutomateSearchCategoryComponent),
            TranslocoPipe,
          ],
        },
      })
      .compileComponents();

    component = undefined;
    fixture = undefined;
  });

  function createComponent() {
    fixture = TestBed.createComponent(DrawingsPageToolbarAiComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    return component;
  }

  it('should disable the AI button when no digital drawings are selected', () => {
    selectedDrawingIds.set(new Set(['no-drawing-1']));

    const subject = createComponent();

    expect(subject.isDisabled()).toBe(true);
  });

  it('should only include selected digital drawings when computing the drawing ids', () => {
    selectedDrawingIds.set(new Set(['digital-1', 'no-drawing-1']));

    const subject = createComponent();

    expect(subject.selectedDigitalDrawingsIds()).toEqual(['digital-1']);
    expect(subject.isDisabled()).toBe(false);
  });

  it('should show the popup with the selected drawing ids when the AI button is clicked', () => {
    selectedDrawingIds.set(new Set(['digital-1']));
    const subject = createComponent();

    subject.isPopupVisible.set(true);
    fixture.detectChanges();

    const automateSearch = fixture.debugElement.query(By.css('mep-automate-search-category'));
    expect(ngMocks.input(automateSearch, 'selectedDrawingIds')).toEqual(['digital-1']);
  });

  it('should hide the popup when the automate search panel closes', () => {
    selectedDrawingIds.set(new Set(['digital-1']));
    const subject = createComponent();
    subject.isPopupVisible.set(true);
    fixture.detectChanges();
    const automateSearch = fixture.debugElement.query(By.css('mep-automate-search-category'));

    ngMocks.output(automateSearch, 'onClose').emit();
    fixture.detectChanges();

    expect(subject.isPopupVisible()).toBe(false);
    expect(fixture.debugElement.query(By.css('mep-automate-search-category'))).toBeNull();
  });
});
