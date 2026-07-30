import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { DocumentParsingPlaceholderComponent } from './document-parsing-placeholder.component';

describe('DocumentParsingPlaceholderComponent', () => {
  let component: DocumentParsingPlaceholderComponent;
  let fixture: ComponentFixture<DocumentParsingPlaceholderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DocumentParsingPlaceholderComponent],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: {
            'documentParsing/en-US': {
              title: 'Document Parsing Service',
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

    fixture = TestBed.createComponent(DocumentParsingPlaceholderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });
});
