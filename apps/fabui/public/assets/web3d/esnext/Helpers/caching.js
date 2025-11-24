/**
 * Get device memory cache size in bytes
 */
export function calculateMemoryCacheSize() {
    // navigator.deviceMemory only available in https with Chrome
    // allow caching 100mb per each GB of device memory
    return Math.trunc(100 * 1024 * 1024 * (navigator.deviceMemory ?? 2));
}
/**
 * Get gpu memory cache size in bytes
 */
export function calculateGpuMemoryCacheSize() {
    // Recommended gpu memory usage. 200 bytes per pixel calculated using Google Maps technique for 2560x1440x1GB optimal usage
    // Check for details https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices#Estimate_a_per-pixel_VRAM_Budget
    return Math.trunc(screen.width * screen.height * window.devicePixelRatio * window.devicePixelRatio * 200);
}
//# sourceMappingURL=caching.js.map