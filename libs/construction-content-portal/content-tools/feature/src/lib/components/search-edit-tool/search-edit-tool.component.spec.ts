import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { SearchEditToolComponent } from './search-edit-tool.component';

describe('SearchEditToolComponent', () => {
  let component: SearchEditToolComponent;
  let fixture: ComponentFixture<SearchEditToolComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule,
        TranslocoLocaleModule.forRoot()
      ],
      declarations: [SearchEditToolComponent],
      providers: [],
    })
      .compileComponents();

    fixture = TestBed.createComponent(SearchEditToolComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  }));

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
