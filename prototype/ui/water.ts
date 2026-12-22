import { MAX_RIPPLES, WAVE_LENGTH, WAVE_WIDTH, type RippleShape } from "../../src/core/ripple";

const VERTEX = `
attribute vec2 corner; varying vec2 uv;
void main() { uv = corner * 0.5 + 0.5; gl_Position = vec4(corner, 0.0, 1.0); }`;

// 絵を読む位置をずらすだけで、色や明るさは足さない。波の式はcore/ripple.tsのwaveAtと同じ
const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D scene;
uniform vec2 size;                    // 画面の大きさ(マス単位)
uniform vec4 ripples[${MAX_RIPPLES}]; // x, y, 半径, 揺れの大きさ
void main() {
  vec2 p = vec2(uv.x, 1.0 - uv.y) * size, shift = vec2(0.0);
  for (int i = 0; i < ${MAX_RIPPLES}; i++) {
    vec4 r = ripples[i];
    vec2 away = p - r.xy;
    float d = length(away), ring = d - r.z;
    // 中心では向きが定まらないので、揺れを0に近づける
    shift += away / max(d, 0.001) * smoothstep(0.0, 0.5, d) * r.w
      * sin(ring * ${(2 * Math.PI / WAVE_LENGTH).toFixed(5)}) * exp(-ring * ring / ${(WAVE_WIDTH ** 2).toFixed(5)});
  }
  vec2 q = (p + shift) / size;
  gl_FragColor = texture2D(scene, vec2(q.x, 1.0 - q.y));
}`;

/** 盤面の絵を、水面越しに見たようにゆがめる */
export class Water {
  readonly canvas = document.createElement("canvas");
  private gl: WebGLRenderingContext | null = null;
  private size: WebGLUniformLocation | null = null;
  private ripples: WebGLUniformLocation | null = null;
  private readonly data = new Float32Array(MAX_RIPPLES * 4);

  constructor() {
    this.setUp();
    this.canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.gl = null; });
    this.canvas.addEventListener("webglcontextrestored", () => this.setUp());
  }

  private setUp(): void {
    const gl = this.canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { console.warn("波紋を使えません", gl.getProgramInfoLog(program)); return; }
    gl.useProgram(program);

    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); // 画面を覆う三角形1つ
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner); gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const side of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, side, gl.CLAMP_TO_EDGE);
    for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    this.size = gl.getUniformLocation(program, "size");
    this.ripples = gl.getUniformLocation(program, "ripples");
    this.gl = gl;
  }

  /** ゆがめた絵を返す。揺れがないときや、WebGLが使えない端末では元の絵をそのまま返す */
  refract(scene: HTMLCanvasElement, shapes: readonly RippleShape[], cellPx: number): HTMLCanvasElement {
    const { gl, canvas, data } = this;
    if (!gl || shapes.length === 0) return scene;
    if (canvas.width !== scene.width || canvas.height !== scene.height) {
      canvas.width = scene.width; canvas.height = scene.height;
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    data.fill(0);
    // 前の回の波が残っているときは、新しい方を優先する
    shapes.slice(-MAX_RIPPLES).forEach((r, i) => data.set([r.x, r.y, r.radius, r.height], i * 4));
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, scene);
    gl.uniform2f(this.size, scene.width / cellPx, scene.height / cellPx);
    gl.uniform4fv(this.ripples, data);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return canvas;
  }
}
