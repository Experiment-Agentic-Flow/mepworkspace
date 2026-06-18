import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { NoDrawingsComponent } from './no-drawings.component';

describe('NoDrawingsComponent', () => {
  let fixture: ComponentFixture<NoDrawingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        NoDrawingsComponent,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
        }),
      ],
    }).compileComponents();

    fixture = undefined;
  });

  it('should render the no drawings message when displayed', () => {
    fixture = TestBed.createComponent(NoDrawingsComponent);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('h3').textContent).toContain('drawingsFeature.drawings.noDrawingsAdded');
    expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
  });
});
