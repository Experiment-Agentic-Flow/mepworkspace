import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { NewVersionDrawingsGridComponent } from './new-version-drawings-grid.component';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { MockService } from 'ng-mocks';

describe('NewVersionDrawingsGridComponent', () => {
  let component: NewVersionDrawingsGridComponent;
  let fixture: ComponentFixture<NewVersionDrawingsGridComponent>;
  let drawingsFacade: DrawingsFacade;

  beforeEach(async () => {
    drawingsFacade = MockService(DrawingsFacade);
    await TestBed.configureTestingModule({
      declarations: [
        NewVersionDrawingsGridComponent,
      ],
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        { provide: DrawingsFacade, useFactory: () => drawingsFacade },
      ],
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(NewVersionDrawingsGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

 
});
