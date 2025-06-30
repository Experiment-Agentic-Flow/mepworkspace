import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { GridItemsCountTemplateComponent } from './grid-items-count-template.component';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('GridItemsCountTemplateComponent', () => {
  let component: GridItemsCountTemplateComponent;
  let fixture: ComponentFixture<GridItemsCountTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        GridItemsCountTemplateComponent,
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
    }).compileComponents();
  });

  function createComponent(inputs: { totalItemsCount?: number; selectedItemsCount?: number } = {}) {
    fixture = TestBed.createComponent(GridItemsCountTemplateComponent);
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

  it('should emit clearSelection event when onClearSelection is called', () => {
  createComponent({ totalItemsCount: 100, selectedItemsCount: 10 });
  
  const clearSelectionSpy = jest.spyOn(component.clearSelection, 'emit');
  
  component.onClearSelection();
  
  expect(clearSelectionSpy).toHaveBeenCalled();
  });
});
