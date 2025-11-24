import { Component, CUSTOM_ELEMENTS_SCHEMA, signal, AfterViewInit, ElementRef, ViewChild, OnInit, inject, Signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ModelPanelComponent } from './components/model-panel/model-panel.component';
import { ProjectFilesFacade } from '@hcworkspace/shared/platform/project-files/data-access';

@Component({
  selector: 'fabui-viewer-3d',
  standalone: true,
  imports: [CommonModule, ModelPanelComponent],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  templateUrl: './viewer-3d.component.html',
  styleUrls: ['./viewer-3d.component.scss'],
})
export class Viewer3dComponent implements OnInit, AfterViewInit {
  private featureFlagsApi = inject(FeatureFlagsApi);
  private projectFilesFacade = inject(ProjectFilesFacade);
  
  // Feature flag for 3D viewer
  show3DViewer!: Signal<boolean>;
  @ViewChild('viewer', { read: ElementRef }) viewerElement?: ElementRef;
  @ViewChild(ModelPanelComponent) modelPanel?: ModelPanelComponent;
  
  viewerInstance: any = null; // Will hold the Web3D viewer instance
  
  // Track loaded TC models: modelId -> { url, fileId }
  private loadedTCModels = new Map<string, { url: string; fileId: string }>();
  
  // Track if toolbar should be shown
  // The toolbar needs to be initialized, but we load models via API instead of model-url attribute
  showToolbar = signal<boolean>(true);
  
  constructor() {
    // Initialize feature flag in constructor (Mike's pattern)
    this.show3DViewer = this.featureFlagsApi.getFlagStatus('Corsa_ProjectDetails_3DViewer');
  }
  
  ngOnInit(): void {
    // Check feature flag before initializing
    if (!this.show3DViewer()) {
      return;
    }
  }
  
  ngAfterViewInit(): void {
    // Check feature flag before initializing viewer
    if (!this.show3DViewer()) {
      return;
    }
    
    // Listen for viewer events
    if (this.viewerElement) {
      const viewer = this.viewerElement.nativeElement;
      
      console.log('🔧 ngAfterViewInit - Setting up viewer instance capture');
      console.log('   Viewer element:', viewer);
      console.log('   Viewer tagName:', viewer.tagName);
      
      // ⭐ NEW STRATEGY: The tc-fab-viewer-3d uses LIGHT DOM, not shadow DOM!
      // Poll for the web3d-viewer element in the regular DOM
      console.log('🔍 Starting polling for viewer instance (light DOM)...');
      
      let attempts = 0;
      const maxAttempts = 300; // 30 seconds max
      const pollInterval = setInterval(() => {
        attempts++;
        
        const webComp = viewer as any;
        
        // Strategy 1: Look for web3d-viewer element in light DOM (regular children)
        const web3dElement = viewer.querySelector('web3d-viewer');
        
        if (web3dElement && !this.viewerInstance) {
          console.log(`🎯 web3d-viewer element found after ${attempts * 100}ms!`);
          
          // The web3d-viewer element itself should be the API
          if (typeof (web3dElement as any).getModels === 'function') {
            this.viewerInstance = web3dElement;
            console.log('✅ The web3d-viewer element IS the viewer API!');
            clearInterval(pollInterval);
            
            // Log models
            this.viewerInstance.getModels().then((models: any[]) => {
              console.log(`📦 ${models.length} model(s) available:`, models.map((m: any) => m.modelId));
            });
          } else {
            console.warn('   ⚠️ web3d-viewer element found but getModels() not available yet');
          }
        }
        
        // Strategy 2: Try to find canvas element in light DOM
        if (!this.viewerInstance) {
          const canvas = viewer.querySelector('canvas');
          if (canvas && attempts % 10 === 0) {
            console.log(`   Canvas exists at attempt ${attempts}, but web3d-viewer not ready yet...`);
          }
        }
        
        if (attempts >= maxAttempts) {
          console.error('❌ Timeout: Could not find viewer instance after 30 seconds');
          console.error('   Web component children:', Array.from(viewer.children).map((c: any) => c.tagName));
          clearInterval(pollInterval);
        }
      }, 100);
    }
  }

  onLayersButtonClick(): void {
    console.log('🎯 Project Data button clicked!');
    this.modelPanel?.toggle();
  }

  /**
   * Handle model visibility change event from panel
   */
  async onModelVisibilityChanged(event: { modelId: string; visible: boolean }): Promise<void> {
    console.log(`🎬 onModelVisibilityChanged START: modelId=${event.modelId}, visible=${event.visible}`);
    
    // Set loading state in the panel
    if (this.modelPanel) {
      this.modelPanel.setModelLoading(event.modelId, true);
      console.log(`✅ Loading state set to TRUE in onModelVisibilityChanged`);
    }

    // Add a small delay to allow Angular change detection to render the loader
    // This ensures the UI shows the loading state before the async operation starts
    await new Promise(resolve => setTimeout(resolve, 50));

    try {
      // Perform the load/unload operation
      console.log(`⏳ About to call setModelVisibility...`);
      await this.setModelVisibility(event.modelId, event.visible);
      console.log(`✅ setModelVisibility completed`);
      
      // Update visibility state in the panel after successful load/unload
      if (this.modelPanel) {
        const currentVisibility = this.modelPanel.modelVisibility();
        const newVisibility = new Map(currentVisibility);
        newVisibility.set(event.modelId, event.visible);
        this.modelPanel.modelVisibility.set(newVisibility);
      }
    } catch (error) {
      console.error(`❌ Failed to ${event.visible ? 'load' : 'unload'} model:`, error);
    } finally {
      // Clear loading state
      console.log(`🏁 Finally block: clearing loading state`);
      if (this.modelPanel) {
        this.modelPanel.setModelLoading(event.modelId, false);
        console.log(`✅ Loading state set to FALSE in finally block`);
      }
    }
  }

  /**
   * Toggle model loading/unloading in the 3D viewer
   * Based on UX prototype pattern: actually unload/reload models instead of just hiding them
   * @param modelId The model ID or filename to toggle
   * @param visible Whether the model should be loaded (true) or unloaded (false)
   */
  async setModelVisibility(modelId: string, visible: boolean): Promise<void> {
    // If viewer instance is not set, try one more time to get it directly
    if (!this.viewerInstance && this.viewerElement) {
      console.warn('⚠️ Viewer instance was null, attempting direct capture...');
      const webComp = this.viewerElement.nativeElement as any;
      
      // Try direct properties first
      this.viewerInstance = webComp.viewer || webComp._viewer || webComp.viewerInstance;
      console.log('   Direct properties check:', { 
        hasViewer: !!webComp.viewer, 
        has_viewer: !!webComp._viewer, 
        hasViewerInstance: !!webComp.viewerInstance 
      });
      
      // If not found, look in LIGHT DOM (not shadow DOM - tc-fab-viewer-3d doesn't use shadow DOM!)
      if (!this.viewerInstance) {
        console.log('   Looking for web3d-viewer in light DOM (tc-fab-viewer-3d children)...');
        const web3dElement = webComp.querySelector('web3d-viewer');
        console.log('   web3d-viewer element:', web3dElement);
        
        if (web3dElement) {
          console.log('   Has getModels?', typeof (web3dElement as any).getModels);
          
          if (typeof (web3dElement as any).getModels === 'function') {
            this.viewerInstance = web3dElement;
            console.log('✅ Captured viewer from light DOM web3d-viewer element!');
          } else {
            console.warn('   ⚠️ web3d-viewer element found but getModels() not available yet');
            console.warn('   The viewer may still be initializing. Try clicking again in a moment.');
          }
        } else {
          console.warn('   ⚠️ No web3d-viewer element found yet');
          console.warn('   tc-fab-viewer-3d children:', Array.from(webComp.children).map((c: any) => c.tagName));
        }
      }
      
      if (this.viewerInstance) {
        console.log('✅ Successfully captured viewer instance directly!');
      }
    }

    if (!this.viewerInstance) {
      console.error('❌ Viewer instance not ready. Cannot toggle model.');
      console.error('   The 3D viewer is still initializing. Please wait a few seconds and try again.');
      throw new Error('Viewer instance not ready');
    }

    console.log(`🔍 ${visible ? 'Loading' : 'Unloading'} model: "${modelId}"`);
    console.log(`   Viewer instance available:`, !!this.viewerInstance);
    console.log(`   Has unload method:`, typeof this.viewerInstance.unload);
    
    try {
      if (visible) {
        // ✅ LOAD MODEL - Check if it's a TC file or local file
        let modelLoadUrl: string;
        
        // Check if this is a Trimble Connect file (has TC file ID format)
        // TC file IDs are typically alphanumeric like "woC32em2Fb0"
        const isTCFile = modelId.length < 20 && !modelId.includes('/') && !modelId.includes('.');
        
        if (isTCFile) {
          console.log(`📥 Loading Trimble Connect model: ${modelId}`);
          
          // Get download URL from Trimble Connect
          const downloadUrlResponse = await this.projectFilesFacade.getConnectFileDownloadUrl(modelId);
          modelLoadUrl = downloadUrlResponse.url;
          
          // Store TC model info for later unloading
          this.loadedTCModels.set(modelId, {
            url: modelLoadUrl,
            fileId: modelId
          });
          
          console.log(`✅ Got TC download URL: ${modelLoadUrl.substring(0, 100)}...`);
        } else {
          // Local file path (e.g., /assets/models/example.trb)
          console.log(`📥 Loading local model from path: ${modelId}`);
          modelLoadUrl = modelId;
        }
        
        // Load the model into the viewer via API (not via model-url attribute)
        // This prevents duplicate model loading
        const model = await this.viewerInstance.load(modelLoadUrl, {
          modelId: modelId,
          fitToView: true
        });
        
        console.log(`✅ Model loaded successfully:`, model);
        
        // Ensure toolbar is visible after first model loads
        this.showToolbar.set(true);
      } else {
        // ❌ UNLOAD MODEL - using viewer.unload() API
        console.log(`📤 START: Unloading model: "${modelId}"`);
        console.log(`   Viewer instance type:`, this.viewerInstance.constructor?.name || typeof this.viewerInstance);
        console.log(`   Has getModels:`, typeof this.viewerInstance.getModels);
        console.log(`   Has unload:`, typeof this.viewerInstance.unload);
        
        // Get the actual modelId from loaded models
        console.log(`   Calling getModels()...`);
        const models = await this.viewerInstance.getModels();
        console.log(`   getModels() returned:`, models?.length, 'models');
        console.log(`📦 Currently loaded models (${models.length}):`, models.map((m: any) => ({
          modelId: m.modelId,
          type: m.modelId.includes('markup') ? 'markup' : 'model'
        })));
        
        // Filter out markup models
        const nonMarkupModels = models.filter((m: any) => !m.modelId.includes('markup'));
        console.log(`📦 Non-markup models (${nonMarkupModels.length}):`, nonMarkupModels.map((m: any) => m.modelId));
        
        // Try to find the model by exact modelId match first
        let matchingModel = nonMarkupModels.find((m: any) => m.modelId === modelId);
        
        // If not found, try to match by TC file ID (stored in loadedTCModels)
        if (!matchingModel && this.loadedTCModels.has(modelId)) {
          console.log(`🔍 Looking for TC model with fileId: ${modelId}`);
          const tcModelInfo = this.loadedTCModels.get(modelId);
          console.log(`   Stored TC model info:`, tcModelInfo);
          
          // Try to match by URL fragments or file ID in the modelId
          matchingModel = nonMarkupModels.find((m: any) => {
            const matches = m.modelId.includes(modelId) || 
                          (tcModelInfo?.url && m.modelId.includes(tcModelInfo.url.split('/').pop()?.split('?')[0] || ''));
            if (matches) {
              console.log(`   ✓ Match found: ${m.modelId}`);
            }
            return matches;
          });
        }
        
        // If still not found, and there's only one non-markup model, use that
        if (!matchingModel && nonMarkupModels.length === 1) {
          console.log(`🎯 Only one model loaded, using that one`);
          matchingModel = nonMarkupModels[0];
        }
        
        if (matchingModel) {
          console.log(`🎯 Found model to unload: "${matchingModel.modelId}"`);
          
          try {
            await this.viewerInstance.unload(matchingModel.modelId, {
              fitToView: false  // Don't fit to view if models remain
            });
            
            console.log(`✅ Model unloaded from viewer`);
            
            // Clean up TC model tracking
            this.loadedTCModels.delete(modelId);
            
            // Check if any non-markup models remain
            const remainingModels = await this.viewerInstance.getModels();
            const remainingNonMarkup = remainingModels.filter((m: any) => !m.modelId.includes('markup'));
            
            console.log(`📦 Remaining non-markup models: ${remainingNonMarkup.length}`);
            console.log(`✅ Model unload complete`);
          } catch (unloadError) {
            console.error(`❌ Error during unload:`, unloadError);
            throw unloadError;
          }
        } else {
          console.warn(`⚠️ No matching model found to unload with ID: ${modelId}`);
          console.warn(`   Requested: ${modelId}`);
          console.warn(`   Available: ${nonMarkupModels.map((m: any) => m.modelId).join(', ')}`);
          console.warn(`   TC models map:`, Array.from(this.loadedTCModels.entries()));
        }
      }
    } catch (error) {
      console.error(`❌ Error ${visible ? 'loading' : 'unloading'} model:`, error);
      console.error(`   Error type:`, error instanceof Error ? error.constructor.name : typeof error);
      console.error(`   Error message:`, error instanceof Error ? error.message : String(error));
      console.error(`   Stack:`, error instanceof Error ? error.stack : 'No stack trace');
      throw error; // Re-throw so parent component knows it failed
    }
  }
}
