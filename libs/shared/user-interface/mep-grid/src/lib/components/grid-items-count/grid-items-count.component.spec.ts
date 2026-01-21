import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { GridItemsCountComponent } from './grid-items-count.component';

describe('GridItemsCountComponent', () => {
  let component: GridItemsCountComponent;
  let fixture: ComponentFixture<GridItemsCountComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        GridItemsCountComponent,
        TranslocoTestingModule.forRoot({
          langs: {
            en: {
              mepGrid: {
                toolbar: {
                  totalItemsCount: 'items',
                  selectedItemsCount: 'selected',
                },
              },
            },
          },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
            reRenderOnLangChange: true,
            prodMode: false,
          },
        }),
      ],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();
  });

  function createComponent(inputs: { totalItemsCount?: number; selectedItemsCount?: number } = {}) {
    fixture = TestBed.createComponent(GridItemsCountComponent);
    component = fixture.componentInstance;

    Object.keys(inputs).forEach((key) => {
      fixture.componentRef.setInput(key, inputs[key]);
    });
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should display total items count when no items are selected', () => {
    createComponent({ totalItemsCount: 100, selectedItemsCount: 0 });

    const spanElement = fixture.debugElement.query(By.css('.item-count-display span')).nativeElement;
    expect(spanElement.textContent).toContain('100 items');
  });

  it('should display selected items count when items are selected', () => {
    createComponent({ totalItemsCount: 100, selectedItemsCount: 10 });

    const spanElement = fixture.debugElement.query(By.css('.item-count-display span')).nativeElement;
    expect(spanElement.textContent).toContain('10 / 100 selected');
  });

  it('should emit clearSelectionClicked event when onClearSelection is called', () => {
    createComponent({ totalItemsCount: 100, selectedItemsCount: 10 });

    const clearSelectionClickedSpy = jest.spyOn(component.clearSelectionClicked, 'emit');

    component.onClearSelection();

    expect(clearSelectionClickedSpy).toHaveBeenCalled();
  });
});
