import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TypicalContextMenuComponent } from './typical-context-menu.component';
import { TypicalsFacade, TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { of } from 'rxjs';

describe('TypicalContextMenuComponent', () => {
  let component: TypicalContextMenuComponent;
  let fixture: ComponentFixture<TypicalContextMenuComponent>;
  let typicalsFacade: jest.Mocked<TypicalsFacade>;
  let typicalsService: jest.Mocked<TypicalsService>;

  beforeEach(async () => {
    const typicalsFacadeStub = {
      addItemsToTypical: jest.fn(),
    };

    const typicalsServiceStub = {
      getDataSourceConfiguration: jest.fn().mockReturnValue({
        load: jest.fn().mockResolvedValue([
          { id: '1', itemDescription: 'Typical 1' },
          { id: '2', itemDescription: 'Typical 2' },
        ]),
      }),
    };

    await TestBed.configureTestingModule({
      imports: [
        TypicalContextMenuComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {}, typicals: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: TypicalsFacade, useValue: typicalsFacadeStub },
        { provide: TypicalsService, useValue: typicalsServiceStub },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(TypicalContextMenuComponent);
    component = fixture.componentInstance;
    typicalsFacade = TestBed.inject(TypicalsFacade) as jest.Mocked<TypicalsFacade>;
    typicalsService = TestBed.inject(TypicalsService) as jest.Mocked<TypicalsService>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load typicals on init', () => {
    fixture.detectChanges();
    expect(typicalsService.getDataSourceConfiguration).toHaveBeenCalled();
    expect(component.existingTypicalItems).toBeDefined();
  });

  it('should emit typicalSelected event when item is clicked', () => {
    const itemIds = ['item1', 'item2'];
    component.itemIdsToAdd = itemIds;

    const emitSpy = jest.spyOn(component.typicalSelected, 'emit');
    const event = {
      itemData: { id: '1' },
    };

    component.onItemClick(event);

    expect(emitSpy).toHaveBeenCalledWith({
      typicalId: '1',
      itemIds: itemIds,
    });
  });

  it('should emit createNewTypical event when create button is clicked', () => {
    const itemIds = ['item1', 'item2'];
    component.itemIdsToAdd = itemIds;

    const emitSpy = jest.spyOn(component.createNewTypical, 'emit');

    component.onCreateTypicalClick();

    expect(emitSpy).toHaveBeenCalledWith({
      itemIds: itemIds,
    });
  });

  it('should handle disabled state from observable', (done) => {
    component.disableButton$ = of(true);

    component.disableButton$.subscribe((disabled) => {
      expect(disabled).toBe(true);
      done();
    });
  });
});
