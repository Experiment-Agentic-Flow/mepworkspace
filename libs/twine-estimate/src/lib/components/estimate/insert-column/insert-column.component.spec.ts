import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { InsertColumnComponent } from './insert-column.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { RouterTestingModule } from '@angular/router/testing';

describe('InsertColumnComponent', () => {
  let component: InsertColumnComponent;
  let fixture: ComponentFixture<InsertColumnComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [InsertColumnComponent],
      imports: [
        RouterTestingModule,
        TwineCommonModule
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(InsertColumnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
