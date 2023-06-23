import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConnectDrawingsDropdownFoldersComponent } from './connect-drawings-folders-dropdown.component';

describe('ConnectDrawingsDropdownComponent', () => {
  let component: ConnectDrawingsDropdownFoldersComponent;
  let fixture: ComponentFixture<ConnectDrawingsDropdownFoldersComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConnectDrawingsDropdownFoldersComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConnectDrawingsDropdownFoldersComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
