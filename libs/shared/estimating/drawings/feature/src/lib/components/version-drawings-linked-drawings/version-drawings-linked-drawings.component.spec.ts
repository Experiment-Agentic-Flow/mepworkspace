import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VersionDrawingsLinkedDrawingsComponent } from './version-drawings-linked-drawings.component';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';

describe('VersionDrawingsLinkedDrawingsComponent', () => {
  let component: VersionDrawingsLinkedDrawingsComponent;
  let fixture: ComponentFixture<VersionDrawingsLinkedDrawingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        VersionDrawingsLinkedDrawingsComponent,
        TranslocoTestingModule.forRoot({
            langs: { en: {} },
            translocoConfig: {
              availableLangs: ['en'],
              defaultLang: 'en',
            },
          }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(VersionDrawingsLinkedDrawingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
