import { Component, OnDestroy, OnInit } from '@angular/core';
import { ProjectFacade, Project, createProject } from '@hcworkspace/electricaldomain/controlpanel/data-access';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable, of, Subject } from 'rxjs';
import { Store } from '@ngrx/store';
import { Regulation } from 'libs/electricaldomain/common/data-access/src/lib/common.models';
@Component({
  selector: 'mep-createproject',
  templateUrl: './createproject.component.html',
  styleUrls: ['./createproject.component.scss'],
})
export class CreateProjectComponent implements OnInit, OnDestroy {
  private sub: any;
  projectName: string = 'My Project';
  regulations: any[] = [
    { reg: Regulation.Uk, display: "UK" },
    { reg: Regulation.UkAmendment2, display: "UK Amd 2" },
    { reg: Regulation.Dewa, display: "DEWA" },
    { reg: Regulation.Addc, display: "ADDC" },
    { reg: Regulation.Nen, display: "NEN" },
    { reg: Regulation.Nen2020, display: "NEN 2020" },
    { reg: Regulation.Iec, display: "IEC" },
    { reg: Regulation.Vde, display: "VDE" }
  ];
  regulation: string = '';

  constructor(private projectFacade: ProjectFacade, private readonly store: Store<Project>,
    private route: ActivatedRoute, private readonly router: Router) {
  }
  ngOnDestroy(): void {
    this.sub.unsubscribe();
  }

  ngOnInit(): void {
    this.regulation = this.regulations[0].display;
    this.sub = this.projectFacade.createdProject$.pipe().subscribe((created =>{
      if (created !== undefined)
      {
        this.router.navigate(['/project/' + created]);
      }
    }));
  }

  create(): void {
    const r = this.regulations.find(p => p.display === this.regulation);
    this.store.dispatch(createProject({name: this.projectName, regulation: r.reg}));
  }
}
