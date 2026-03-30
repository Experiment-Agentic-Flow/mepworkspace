import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FileGenerationComponent } from './file-generation.component';

describe('FileGenerationComponent', () => {
  let component: FileGenerationComponent;
  let fixture: ComponentFixture<FileGenerationComponent>;
  let nativeElement: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FileGenerationComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(FileGenerationComponent);
    component = fixture.componentInstance;
    nativeElement = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render the file generation container', () => {
    const container = nativeElement.querySelector('.file-generation-container');

    expect(container).toBeTruthy();
  });

  it('should render a router outlet inside the container', () => {
    const container = nativeElement.querySelector('.file-generation-container');
    const outlet = nativeElement.querySelector('router-outlet');

    expect(container?.contains(outlet)).toBe(true);
  });

  it('should render only one router outlet', () => {
    const outlets = nativeElement.querySelectorAll('router-outlet');

    expect(outlets.length).toBe(1);
  });
});
