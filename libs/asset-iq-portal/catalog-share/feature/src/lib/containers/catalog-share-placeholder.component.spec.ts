import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { CatalogSharePlaceholderComponent } from './catalog-share-placeholder.component';

describe('CatalogSharePlaceholderComponent', () => {
  let component: CatalogSharePlaceholderComponent;
  let fixture: ComponentFixture<CatalogSharePlaceholderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [CatalogSharePlaceholderComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            'catalogShare/en-US': {
              title: 'Catalog Share',
              description: 'Placeholder',
              comingSoon: 'Coming soon',
            },
          },
          translocoConfig: {
            availableLangs: ['en-US'],
            defaultLang: 'en-US',
          },
        }),
      ],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(CatalogSharePlaceholderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
