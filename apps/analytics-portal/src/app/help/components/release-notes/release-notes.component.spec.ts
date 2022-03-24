import { TestBed } from '@angular/core/testing';
import {
  Pipe,
  PipeTransform,
  Injectable,
  CUSTOM_ELEMENTS_SCHEMA,
  NO_ERRORS_SCHEMA,
  Directive,
  Input,
  Output,
} from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ReleaseNotesComponent } from './release-notes.component';
import { ReleaseNotesService } from '../../../../../src/app/services/release-notes.service';
import { UserViewModel } from '../../../../../src/app/models/user-view-model';
import { ReleaseNote } from '../../../../../src/app/models/release-note-model';
import { By } from '@angular/platform-browser';
import { StateService } from '../../../../../src/app/services/state.service';

@Pipe({ name: 'translate' })
class TranslatePipe implements PipeTransform {
  transform(value) {
    return value;
  }
}

@Pipe({ name: 'phoneNumber' })
class PhoneNumberPipe implements PipeTransform {
  transform(value) {
    return value;
  }
}

@Pipe({ name: 'safeHtml' })
class SafeHtmlPipe implements PipeTransform {
  transform(value) {
    return value;
  }
}

const testArray = [
  {
    title: 'Release Notes v2.5',
    img: 'assets/images/need-help/release-notes/v2_4RN.png',
    url: 'assets/pdf/need-help/release-notes/Construction%20Analytics%20v2.5%20Release%20Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v2.4',
    img: 'assets/images/need-help/release-notes/v2_4RN.png',
    url: 'assets/pdf/need-help/release-notes/Construction%20Analytics%20v2.4%20Release%20Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v2.3',
    img: 'assets/images/need-help/release-notes/v2_3RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Construction%20Analytics%20v2.3.2%20Release%20Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v2.2',
    img: 'assets/images/need-help/release-notes/v2_2RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Construction%20Analytics%20v2.2%20Release%20Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v2.1',
    img: 'assets/images/need-help/release-notes/v2_1RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Construction Analytics v2.1 Release Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v2.0',
    img: 'assets/images/need-help/release-notes/v2_0RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Construction Analytics v2.0 Release Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v1.9',
    img: 'assets/images/need-help/release-notes/v1_9RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Manufacturer Construction Analytics v1.9 Release Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v1.8',
    img: 'assets/images/need-help/release-notes/v1_8RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Construction Analytics v1.8 Release Notes.pdf',
    audience: 'all',
    date: '',
  },
  {
    title: 'Release Notes v1.6',
    img: 'assets/images/need-help/release-notes/v1_6RN.PNG',
    url: 'assets/pdf/need-help/release-notes/Construction Analytics v1.6 Release Notes July 2020.pdf',
    audience: 'all',
    date: '',
  },
];

@Injectable()
class MockReleaseNoteService {
  get allReleaseNotes(): ReleaseNote[] {
    return testArray;
  }

  get currentReleaseNotes(): ReleaseNote {
    return testArray[0];
  }

  get historicalReleaseNotes(): ReleaseNote[] {
    const arr = [...testArray];
    arr.splice(0, 1);
    return arr;
  }

  get allReleaseNotesDistributor(): ReleaseNote[] {
    const rn = [];
    return rn;
  }

  get currentReleaseNotesDistributor(): ReleaseNote {
    return this.allReleaseNotesDistributor[0];
  }

  get historicalReleaseNotesDistributor(): ReleaseNote[] {
    const arr = this.allReleaseNotesDistributor;
    arr.splice(0, 1);
    return arr;
  }

  get allReleaseNotesContractor(): ReleaseNote[] {
    const rn = [];
    return rn;
  }

  get currentReleaseNotesContractor(): ReleaseNote {
    return this.allReleaseNotesContractor[0];
  }

  get historicalReleaseNotesContractor(): ReleaseNote[] {
    const arr = this.allReleaseNotesContractor;
    arr.splice(0, 1);
    return arr;
  }

  public releaseRole = '';
}

const mockUser = new UserViewModel();
mockUser.userId = '1234';
mockUser.customerRole = 'INTERNAL';
mockUser.tosAccepted = true;

const mockStateService = {
  currentUser: new UserViewModel(),
};

describe('ReleaseNotesComponent', () => {
  let fixture;
  let component;
  let service: ReleaseNotesService;

  beforeEach(() => {
    service = new MockReleaseNoteService();

    TestBed.configureTestingModule({
      imports: [FormsModule, ReactiveFormsModule],
      declarations: [ReleaseNotesComponent, TranslatePipe, PhoneNumberPipe, SafeHtmlPipe],
      schemas: [CUSTOM_ELEMENTS_SCHEMA, NO_ERRORS_SCHEMA],
      providers: [
        { provide: ReleaseNotesService, useValue: service },
        { provide: StateService, useValue: mockStateService },
      ],
    })
      .overrideComponent(ReleaseNotesComponent, {})
      .compileComponents();
    fixture = TestBed.createComponent(ReleaseNotesComponent);
    component = fixture.debugElement.componentInstance;
  });

  afterEach(() => {
    component.ngOnDestroy = () => {};
    fixture.destroy();
  });

  it('should run #constructor()', async () => {
    expect(component).toBeTruthy();
  });

  it('should run #ngOnInit()', async () => {
    spyOn(component, 'getReleaseNotes');
    component.ngOnInit();
    expect(component.getReleaseNotes).toHaveBeenCalled();
  });

  it('should flip the isOpen variable if the toggle function is called', async () => {
    component.isOpen = false;
    component.toggle();
    expect(component.isOpen).toEqual(true);
  });

  it('should run #getReleaseNotes()', async () => {
    component.releaseNotesService.releaseRole = 'manufacturer';
    component.getReleaseNotes();
    expect(component.currentReleaseNotes.title).toEqual(testArray[0].title);
    expect(component.historicalReleaseNotes[0].title).toEqual(testArray[1].title);
  });

  it('should run #getReleaseNotes(), if there are no release notes for a role, the current release notes ahould be undefined - Contractor', async () => {
    component.releaseNotesService.releaseRole = 'CONTRACTOR';
    component.getReleaseNotes();
    expect(component.currentReleaseNotes).toEqual(undefined);
    expect(component.historicalReleaseNotes).toEqual([]);
  });

  it('should run #getReleaseNotes(), if there are no release notes for a role, the current release notes ahould be undefined - Distributor', async () => {
    component.releaseNotesService.releaseRole = 'DISTRIBUTOR';
    component.getReleaseNotes();
    expect(component.currentReleaseNotes).toEqual(undefined);
    expect(component.historicalReleaseNotes).toEqual([]);
  });

  it('should expand the release notes accordion on click', async () => {
    component.releaseNotesService.releaseRole = 'manufacturer';
    component.toggle();
    fixture.detectChanges();
    const menu = fixture.debugElement.nativeElement.querySelector('#codeCollapseOne');
    expect(menu.classList.contains('show')).toBe(true);
  });

  it('should display message if role has no release notes', async () => {
    component.releaseNotesService.releaseRole = 'CONTRACTOR';
    await component.ngOnInit();
    fixture.detectChanges();
    const message = fixture.debugElement.query(By.css('#relaseNotesNotPresentText')).nativeElement.textContent.trim();
    expect(message).toBeTruthy();
    expect(message).toContain('No release notes available for contractor users yet!');
  });
});
