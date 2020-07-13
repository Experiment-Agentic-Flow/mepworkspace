import { async, TestBed } from '@angular/core/testing';
import { TeklamepSystemmanagerShellModule } from './teklamep-systemmanager-shell.module';

describe('TeklamepSystemmanagerShellModule', () => {
  beforeEach(async(() => {
    TestBed.configureTestingModule({
      imports: [TeklamepSystemmanagerShellModule]
    }).compileComponents();
  }));

  it('should create', () => {
    expect(TeklamepSystemmanagerShellModule).toBeDefined();
  });
});
