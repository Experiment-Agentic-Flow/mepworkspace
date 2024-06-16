import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { LinkedDrawingsItemTemplateComponent } from './linked-drawings-item-template.component';

describe('LinkedDrawingsItemTemplateComponent', () => {
  let component: LinkedDrawingsItemTemplateComponent;
  let fixture: ComponentFixture<LinkedDrawingsItemTemplateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        LinkedDrawingsItemTemplateComponent,
        TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            },
          }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LinkedDrawingsItemTemplateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
