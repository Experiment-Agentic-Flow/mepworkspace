// language=wgsl
export const commonWgsl = `
    const PI: f32 = 3.141592653589793;
            
    fn mod_f(x: f32, y: f32) -> f32 {
        return x - y * floor(x / y);
    }
    
    fn rand(uv: vec2<f32>) -> f32 {
        const a: f32 = 12.9898;
        const b: f32 = 78.233;
        const c: f32 = 43758.5453;
        let dt: f32 = dot(uv, vec2<f32>(a, b));
        let sn: f32 = mod_f(dt, PI);
        return fract(sin(sn) * c);
    }
    
    fn dithering(color: vec3<f32>, uv: vec2<f32>) -> vec3<f32> {
        let grid_position: f32 = rand(uv);
        const base_shift: vec3<f32> = vec3<f32>(0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0);
        let dither_shift_RGB: vec3<f32> = mix(2.0 * base_shift, -2.0 * base_shift, vec3<f32>(grid_position));
        return color + dither_shift_RGB;
    }
`;
//# sourceMappingURL=common.wgsl.js.map