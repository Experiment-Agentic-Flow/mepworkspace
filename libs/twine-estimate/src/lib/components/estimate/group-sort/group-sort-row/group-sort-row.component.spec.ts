import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupSortRowComponent } from './group-sort-row.component';
import { TwineCommonModule } from '@hcworkspace/twine-libraries';
import { MatIconModule } from '@angular/material/icon';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

//Todo Later
xdescribe('GroupSortRowComponent', () => {
  let component: GroupSortRowComponent;
  let fixture: ComponentFixture<GroupSortRowComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [ TwineCommonModule, TranslocoTestingModule, MatIconModule ],
      declarations: [ GroupSortRowComponent ],
      providers: [
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false }} },
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GroupSortRowComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
