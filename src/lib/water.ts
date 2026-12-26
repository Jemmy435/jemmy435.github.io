/*
 * Zero-g water for the hero orb's Ousia ring (WebGL 1, one quad, one draw a frame).
 *
 * The ring texture is pushed around by two layers of smooth noise: a slow sway
 * that bends and squashes the streams as whole blobs, and faster, smaller
 * ripples over their surface. The noise's time axis is offset across the
 * picture so the water never pauses everywhere at once. A flow map (white =
 * water, black = crystals and the marble's edge) scales the push per pixel,
 * so the water jiggles while the crystals stay solid. Its black areas are
 * padded wider than the largest push, so no crystal edge is ever smeared.
 */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform sampler2D uTex;
uniform sampler2D uFlow;
uniform float uTime;
uniform float uEnergy;
varying vec2 vUv;

float hash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  vec3 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(mix(hash(i), hash(i + vec3(1.0, 0.0, 0.0)), u.x),
                 mix(hash(i + vec3(0.0, 1.0, 0.0)), hash(i + vec3(1.0, 1.0, 0.0)), u.x), u.y),
             mix(mix(hash(i + vec3(0.0, 0.0, 1.0)), hash(i + vec3(1.0, 0.0, 1.0)), u.x),
                 mix(hash(i + vec3(0.0, 1.0, 1.0)), hash(i + vec3(1.0, 1.0, 1.0)), u.x), u.y), u.z) * 2.0 - 1.0;
}

void main() {
  float m = texture2D(uFlow, vUv).r * uEnergy;
  vec2 p = vUv * 4.2;
  float zs = uTime * 0.55 + dot(p, vec2(0.37, 0.61));
  vec2 sway = vec2(noise(vec3(p, zs)), noise(vec3(p + 19.1, zs + 3.7)));
  vec2 q = vUv * 12.0;
  float zr = uTime * 1.6 + dot(q, vec2(0.23, 0.41));
  vec2 ripple = vec2(noise(vec3(q, zr)), noise(vec3(q + 31.7, zr + 5.3)));
  gl_FragColor = texture2D(uTex, vUv + (sway * 0.018 + ripple * 0.005) * m);
}`;

export interface Water {
  /** Draw the water at time t (seconds) with the given agitation (1 = calm). */
  draw(t: number, energy: number): void;
  /** Match the drawing buffer to the canvas's size on screen (capped at the texture's own size). */
  resize(): void;
  dispose(): void;
}

export function createWater(canvas: HTMLCanvasElement, tex: HTMLImageElement, flow: HTMLImageElement): Water | null {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "program");
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const textures: WebGLTexture[] = [];
  const upload = (unit: number, img: HTMLImageElement, mipmaps: boolean) => {
    const t = gl.createTexture()!;
    textures.push(t);
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (mipmaps) gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mipmaps ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
  };
  upload(0, tex, true);
  upload(1, flow, false);
  gl.uniform1i(gl.getUniformLocation(prog, "uTex"), 0);
  gl.uniform1i(gl.getUniformLocation(prog, "uFlow"), 1);
  const uTime = gl.getUniformLocation(prog, "uTime");
  const uEnergy = gl.getUniformLocation(prog, "uEnergy");
  gl.clearColor(0, 0, 0, 0);

  const max = Math.max(tex.naturalWidth, 256);
  return {
    resize() {
      // Layout width, not getBoundingClientRect: the canvas turns, and a turned box measures wider
      const px = Math.max(1, Math.min(max, Math.round(canvas.clientWidth * Math.min(devicePixelRatio || 1, 2))));
      if (canvas.width !== px) canvas.width = canvas.height = px;
    },
    draw(t, energy) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uTime, t % 1000);
      gl.uniform1f(uEnergy, energy);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
