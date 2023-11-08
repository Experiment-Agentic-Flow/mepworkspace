import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatSelectModule } from '@angular/material/select';
import { LoadEntity, LoadFacade, LoadType, LoadTypeOptions, setLoadType } from '@hcworkspace/electricaldomain/load/data-access';
import { Store } from '@ngrx/store';

@Component({
  selector: 'mep-load-type',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatSelectModule,
  ],
  templateUrl: './load-type.component.html',
  styleUrls: ['./load-type.component.scss', '../../../../../../common/styles/common.styles.scss'],
})
export class LoadTypeComponent implements OnInit {
  constructor(private loadFacade: LoadFacade, private readonly store: Store<LoadEntity>) {
    this.initialize();
  }

  loadType: LoadType | undefined;
  loadTypeOptions: LoadTypeOptions | undefined;

  ngOnInit(): void { }

  initialize(): void {
    //console.log('initialize in mep-load-type');

    this.loadFacade.fetchedLoad$.pipe().subscribe((load => {
      //console.log('%cIn fetchedLoad$.pipe() in mep-load-type', 'background: black; color: LightGreen');

      if (load !== null && load !== undefined) {
        this.loadType = load.loadType;
      }
    }));

    this.loadFacade.fetchedLoadTypeOptions$.pipe().subscribe(loadTypeOpts => {
      //console.log('%cIn fetchedLoadTypeOptions$.pipe()', 'background: black; color: LightGreen');

      this.loadTypeOptions = loadTypeOpts;
    });
  }

  showLoadTypeForm(): boolean {
    return this.loadType !== undefined &&
      this.loadTypeOptions !== undefined && this.loadTypeOptions.id !== undefined && this.loadTypeOptions.id.availableOptions !== undefined;
  }

  onUpdateLoadType(): void {
    console.log("Entered the \"onUpdateLoadType\" function");

    console.log("Called the \"setLoadType\" action");
    this.store.dispatch(setLoadType({ loadType: this.loadType! }));
  }

  //
  // Strings
  //

  getStringType(): string {
    // en string
    return "Type"

    // nl string
    //return "Type"
  }
}