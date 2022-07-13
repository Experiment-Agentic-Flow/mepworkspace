import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { AssetManagerService } from '@hcworkspace/shared/assemblies/data-access';

@Component({
  selector: 'mep-assembly-builder',
  templateUrl: './assembly-builder.component.html',
  styleUrls: ['./assembly-builder.component.scss'],
})
export class AssemblyBuilderComponent implements OnInit {
  isAssemblyValid = true;
  viewer: any;
  @ViewChild('viewerParent') viewerParent: ElementRef;

  constructor(private assetManager: AssetManagerService) {}

  async ngOnInit() {
    await this.assetManager.init();
    this.viewer = this.assetManager.getViewer();
    if (this.viewerParent && this.viewerParent.nativeElement) {
      // we take our trimbim file and load it into plugin
      this.viewerParent.nativeElement.appendChild(this.viewer);
    }
    await this.assetManager.fitGridToView();
  }

  onValidateAssembly(e) {
    this.isAssemblyValid = e;
  }
}
