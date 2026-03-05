import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AISymbolsLibraryComponent } from './ai-symbols-library.component';

describe('AiSymbolsLibraryComponent', () => {
  let component: AISymbolsLibraryComponent;
  let fixture: ComponentFixture<AISymbolsLibraryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AISymbolsLibraryComponent],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = null;
    component = null;
  });

  function createComponent() {
    fixture = TestBed.createComponent(AISymbolsLibraryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    return component;
  }

  it('should create', () => {
    expect(createComponent()).toBeTruthy();
  });
});
