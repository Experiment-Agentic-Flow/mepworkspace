import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZoneChangeDetection } from '@angular/core';
import { SummaryItemTypeGroupingTemplateComponent } from './summary-item-type-grouping-template.component';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { featureScopeName } from '../../../transloco.scope';

describe('SummaryItemTypeGroupingTemplateComponent', () => {
  let component: SummaryItemTypeGroupingTemplateComponent;
  let fixture: ComponentFixture<SummaryItemTypeGroupingTemplateComponent>;
  let translocoService: TranslocoService;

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
      ],
      declarations: [SummaryItemTypeGroupingTemplateComponent],
      providers: [
        provideZoneChangeDetection()
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryItemTypeGroupingTemplateComponent);
    component = fixture.componentInstance;
    translocoService = TestBed.inject(TranslocoService);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('getItemTypeName', () => {
    it('should return designation translation when item type is designation', () => {
      jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
        if (key === `${featureScopeName}.grid.designation`) {
          return 'designation';
        }
        return key;
      });
      const cell = {
        value: 'designation',
      };

      const result = component.getItemTypeName(cell);

      expect(result).toBe('designation');
    });

    it('should return item type key when not a designation', () => {
      const cell = {
        value: 'someItemType',
      };

      const result = component.getItemTypeName(cell);

      expect(result).toBe('someItemType');
    });
  });
});
