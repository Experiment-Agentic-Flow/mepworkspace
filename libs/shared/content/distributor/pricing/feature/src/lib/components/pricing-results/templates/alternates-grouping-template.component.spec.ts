import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AlternatesGroupingTemplateComponent } from './alternates-grouping-template.component';

describe('AlternatesGroupingTemplateComponent', () => {
  let component: AlternatesGroupingTemplateComponent;
  let fixture: ComponentFixture<AlternatesGroupingTemplateComponent>;

  beforeEach(async () => {
    jest.clearAllMocks();
    await TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          }
        }),
      ],
      declarations: [AlternatesGroupingTemplateComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(AlternatesGroupingTemplateComponent);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('displayItemSummary() should return the item description from the item when there are items on the row', () => {
    const rowData = <any>{
      data: {
        items: [
          {
            manufacturerName: 'Manufacturer',
            catalogNumber: 'Catalog Number',
            itemDescription: "Conduit - EMT 10' Lengths BEST",
            itemType: 'Item Type',
            componentId: 'componentId',
            groupAlternate: 'Item Description',
          },
        ],
      },
    };
    const expectedResult = ['Item Description'];

    expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
  });

  it('displayItemSummary() should return the item description from key when there no are items on the row', () => {
    const rowData = <any>{
      data:
      {
        items: null,

      },
      key:['Item Description']
    }

    const expectedResult = ['Item Description'];

    expect(component.displayItemSummary(rowData)).toEqual(expectedResult);
  });

  ['', undefined, null].forEach((groupAlternate) => {
    it('displayItemSummary() should return the no alternates message', () => {
      const rowData = <any>{
        data: {
          items: [
            {
              manufacturerName: 'Manufacturer',
              catalogNumber: 'Catalog Number',
              itemDescription: undefined,
              itemType: 'Item Type',
              groupAlternate: groupAlternate,
            },
          ],
        },
      };
      const translocoService = TestBed.inject(TranslocoService);
      translocoService.translateObject = jest.fn()
        .mockName('translateObject')
        .mockReturnValue(<any>'Items without alternates');

      expect(component.displayItemSummary(rowData)).toEqual('Items without alternates');
    });
  });
});
