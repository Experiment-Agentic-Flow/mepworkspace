import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TypicalListComponent } from './typical-list.component';
import { TranslocoTestingModule } from '@jsverse/transloco';

// Unmock the component for this test file
jest.unmock('./typical-list.component');

describe('TypicalListComponent', () => {
  let component: TypicalListComponent;
  let fixture: ComponentFixture<TypicalListComponent>;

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
        TypicalListComponent,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TypicalListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should emit listItemClick with event payload', () => {
    const payload = { itemData: { id: 1, itemDescription: 'foo' } } as any;
    jest.spyOn(component.listItemClick, 'emit');

    component.onListItemClick(payload);

    expect(component.listItemClick.emit).toHaveBeenCalledTimes(1);
    expect(component.listItemClick.emit).toHaveBeenCalledWith(payload);
  });

  it('should emit createTypicalClick when footer button handler is called', () => {
    jest.spyOn(component.createTypicalClick, 'emit');

    component.onCreateTypicalClick();

    expect(component.createTypicalClick.emit).toHaveBeenCalledTimes(1);
  });

  it('should expose sensible defaults for inputs', () => {
    expect(component.listClass).toBe('typical-list');
    expect(component.createButtonId).toBe('createTypicalButton');
    expect(component.showListTooltip).toBe(false);
  });
});
