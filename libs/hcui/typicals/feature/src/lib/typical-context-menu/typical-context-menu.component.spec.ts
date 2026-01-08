import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TypicalContextMenuComponent } from './typical-context-menu.component';
import { TypicalsService } from '@hcworkspace/hcui/typicals/data-access';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';

describe('TypicalContextMenuComponent', () => {
  let component: TypicalContextMenuComponent;
  let fixture: ComponentFixture<TypicalContextMenuComponent>;
  let typicalsService: TypicalsService;

  beforeEach(async () => {
    typicalsService = MockService(TypicalsService);
    spyOnAllFunctions(typicalsService);

    (typicalsService.getDataSourceConfiguration as jest.Mock).mockReturnValue({
      load: jest.fn().mockResolvedValue([
        { id: '1', itemDescription: 'Typical 1' },
        { id: '2', itemDescription: 'Typical 2' },
      ]),
    });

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
      providers: [{ provide: TypicalsService, useValue: typicalsService }],
    }).compileComponents();

    fixture = TestBed.createComponent(TypicalContextMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load typicals on init', async () => {
    expect(typicalsService.getDataSourceConfiguration).toHaveBeenCalled();
    expect(component.existingTypicalItems).toBeDefined();

    // Verify load can be called and returns the mocked data
    const data = await component.existingTypicalItems?.load();
    expect(data).toEqual([
      { id: '1', itemDescription: 'Typical 1' },
      { id: '2', itemDescription: 'Typical 2' },
    ]);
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
});
