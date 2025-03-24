import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MepNoDataPlaceholderComponent } from './mep-no-data-placeholder.component';
import { By } from '@angular/platform-browser';

describe('MepNoDataPlaceHolderComponent', () => {
  let component: MepNoDataPlaceholderComponent;
  let fixture: ComponentFixture<MepNoDataPlaceholderComponent>;

   beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [MepNoDataPlaceholderComponent], 
    }).compileComponents();
  });

  function createComponent() {
    fixture = TestBed.createComponent(MepNoDataPlaceholderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set the title correctly', () => {
    createComponent()
    const title = 'No data title';

    component.title = title;
    fixture.detectChanges();

    const titleElement = fixture.debugElement.query(By.css('h2')).nativeElement;
    expect(titleElement.textContent).toContain(title);
  });

  it('should set the message correctly', () => {
    createComponent()
    const message = 'No data message';

    component.message = message;
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('#noDataMessage')).nativeElement;
    expect(messageElement.textContent).toContain(message);
  });
});
