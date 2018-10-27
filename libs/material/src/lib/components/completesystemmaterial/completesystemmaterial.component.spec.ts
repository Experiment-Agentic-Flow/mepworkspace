import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CompletesystemmaterialComponent } from './completesystemmaterial.component';
import { DevExtremeModule } from 'devextreme-angular';

describe('CompletesystemmaterialComponent', () => {
  let component: CompletesystemmaterialComponent;
  let fixture: ComponentFixture<CompletesystemmaterialComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [DevExtremeModule],
      declarations: [ CompletesystemmaterialComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CompletesystemmaterialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
