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

  function createComponent(
    inputs: { title?: string; message?: string; } = {}
  ) {
    fixture = TestBed.createComponent(MepNoDataPlaceholderComponent);
    component = fixture.componentInstance;

    Object.keys(inputs).forEach((key) => {
      fixture.componentRef.setInput(key, inputs[key]);
    });
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    createComponent();
    expect(component).toBeTruthy();
  });

  it('should set the title correctly', () => {
    const title = 'No data title';
    createComponent({title: title})
    fixture.detectChanges();

    const titleElement = fixture.debugElement.query(By.css('h2')).nativeElement;
    expect(titleElement.textContent).toContain(title);
  });

  it('should set the message correctly', () => {
    const message = 'No data message';
    createComponent({message: message})
    fixture.detectChanges();

    const messageElement = fixture.debugElement.query(By.css('#noDataMessage')).nativeElement;
    expect(messageElement.textContent).toContain(message);
  });
});
