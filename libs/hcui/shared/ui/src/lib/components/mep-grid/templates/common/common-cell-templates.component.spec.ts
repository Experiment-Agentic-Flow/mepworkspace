import { async, TestBed } from '@angular/core/testing';
import { CommonCellTemplatesComponent } from './common-cell-templates.component';

describe('CommonCellTemplatesComponent', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ 
        CommonCellTemplatesComponent,
      ],
    })
    .compileComponents();
  }));

  it('should create', () => {
    const fixture = TestBed.createComponent(CommonCellTemplatesComponent);
    const component = fixture.componentInstance;
    expect(component).toBeTruthy();
  });
});
