import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { FieldListComponent } from './field-list.component';
import { RouterTestingModule } from '@angular/router/testing';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { SearchPipe } from '../pipes/search.pipe';

describe('FieldListComponent', () => {
  let component: FieldListComponent;
  let fixture: ComponentFixture<FieldListComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [FieldListComponent, SearchPipe],
      imports: [
        RouterTestingModule,
        TwineCommonModule
      ]
    })
      .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FieldListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
