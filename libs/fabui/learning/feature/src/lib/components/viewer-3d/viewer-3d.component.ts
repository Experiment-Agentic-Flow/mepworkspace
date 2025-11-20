import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, AfterViewInit, ElementRef, ViewChild, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss'],
})
export class Viewer3dComponent implements OnInit, AfterViewInit {
  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  
  modelUrl = signal<string>('/assets/models/duct-spool-example.trb');
  
  ngOnInit(): void {
    // Add global error handlers to catch any unhandled errors
    window.addEventListener('unhandledrejection', (event) => {
      console.error('🚨 Unhandled Promise Rejection:', event.reason);
    });
    
    window.addEventListener('error', (event) => {
      console.error('🚨 Global Error:', event.error || event.message);
    });
    
    // Verify critical Web3D assets are accessible
    console.log('🔍 Checking Web3D assets...');
    const assetsToTest = [
      '/assets/web3d/web3d-plugin-trimbim/dist/workers/TrimbimParser.worker.js',
      '/assets/web3d/images/square.png',
      '/fonts/tcw_svg.woff'
    ];
    
    assetsToTest.forEach(asset => {
      fetch(asset)
        .then(res => {
          if (res.ok) {
            console.log(`✅ Asset OK: ${asset}`);
          } else {
            console.error(`❌ Asset 404: ${asset} (Status: ${res.status})`);
          }
        })
        .catch(err => {
          console.error(`❌ Asset fetch error: ${asset}`, err);
        });
    });
  }
  
  ngAfterViewInit(): void {
    // Listen for viewer events
    if (this.viewerElement) {
      const viewer = this.viewerElement.nativeElement;
      
      viewer.addEventListener('viewer-ready', (event: any) => {
        console.log('✅ 1. Viewer Ready');
        console.log('   Viewer instance:', event.detail);
      });
      
      viewer.addEventListener('loading-progress', (event: any) => {
        const detail = event.detail;
        console.log(`📊 2. Loading: ${detail.progress}% - ${detail.message}`);
      });
      
      viewer.addEventListener('model-loaded', (event: any) => {
        console.log('✅ 3. Model Loaded - TOOLBAR SHOULD APPEAR NOW!');
        console.log('   Model:', event.detail);
        
        // Check if toolbar exists in DOM after model loads
        setTimeout(() => {
          const toolbar = viewer.querySelector('.fab-viewer-3d-toolbar');
          const fabToolbar = viewer.querySelector('.fab-toolbar');
          
          if (toolbar || fabToolbar) {
            console.log('✅ Toolbar element EXISTS in DOM:', toolbar || fabToolbar);
            console.log('   Toolbar HTML:', (toolbar || fabToolbar)?.innerHTML?.substring(0, 200));
          } else {
            console.error('❌ Toolbar element NOT FOUND in DOM');
            console.error('   This means loadingState !== "loaded" or showToolbar is false');
          }
          
          // Check all children
          console.log('📋 Viewer children:', viewer.children.length);
          Array.from(viewer.children).forEach((child: any, i) => {
            if (child.className) {
              console.log(`   Child ${i}: ${child.tagName} class="${child.className}"`);
            }
          });
        }, 500);
      });
      
      viewer.addEventListener('error', (event: any) => {
        console.error('❌ Viewer error event:', event.detail);
      });
      
      // After 3 seconds, do a thorough check
      setTimeout(() => {
        console.log('🔍 3-Second Check:');
        const toolbar = viewer.querySelector('.fab-viewer-3d-toolbar');
        const fabToolbar = viewer.querySelector('.fab-toolbar');
        const canvasElements = viewer.querySelectorAll('canvas');
        
        console.log('   Toolbar found:', !!(toolbar || fabToolbar));
        console.log('   Canvas elements:', canvasElements.length);
        console.log('   Viewer innerHTML length:', viewer.innerHTML.length);
        
        if (!toolbar && !fabToolbar) {
          console.error('❌ TOOLBAR STILL NOT FOUND AFTER 3 SECONDS');
          console.error('   Possible causes:');
          console.error('   1. Model never finished loading (check for "Model Loaded" log above)');
          console.error('   2. showToolbar prop is false (check web component props log)');
          console.error('   3. Web3D assets not loading correctly');
        }
      }, 3000);
    }
  }

  onLayersButtonClick(): void {
    console.log('🎯 Layers/Model Tree button clicked!');
    alert('Layers panel would open here (to be implemented)');
  }
}
