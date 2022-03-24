import { Injectable } from '@angular/core';
import { ReleaseNote } from '../../../src/app/models/release-note-model';

const testArray = [
    {
        title: 'Release Notes v1.8',
        img: 'assets/images/need-help/release-notes/v1_8RN.PNG',
        url: 'assets/pdf/need-help/release-notes/Construction Analytics v1.8 Release Notes.pdf',
        audience: 'all',
        date: ''
    },
    {
        title: 'Release Notes v1.6',
        img: 'assets/images/need-help/release-notes/v1_6RN.PNG',
        url: 'assets/pdf/need-help/release-notes/Construction Analytics v1.6 Release Notes July 2020.pdf',
        audience: 'all',
        date: ''
    }
];

@Injectable({providedIn: 'root'})
export class MockReleaseNoteService {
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
        const rn = [
        ];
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
        const rn = [
        ];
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
}
