import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  viewChild,
} from '@angular/core';
import { FRACTAL_GLASS_FRAG } from './fractal-glass.frag';
import { VERTEX_SHADER } from '../../constants/shader-card.constants';

@Component({
  selector: 'app-shader-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './shader-card.component.html',
  styleUrl: './shader-card.component.scss',
})
export class ShaderCard {
  readonly loopSeconds = input(10);
  /** CSS px. */
  readonly ribWidth = input(46);
  readonly warm = input(0.78);
  readonly grain = input(0.06);
  /** While false, the first frame is held still (e.g. so the GPU isn't shared with an intro animation). */
  readonly playing = input(true);

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    afterNextRender(() => this.start());
  }

  private start() {
    const canvas = this.canvas().nativeElement;
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false });
    if (!gl) return; // CSS fallback stays visible

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRACTAL_GLASS_FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = u('uRes'), uPhase = u('uPhase'), uRib = u('uRibPx'), uRef = u('uRefract'),
      uWarm = u('uWarm'), uGrain = u('uGrain'), uSeed = u('uSeed');

    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let dpr = 1;
    let frame = 0;
    let raf = 0;
    let visible = true;

    const draw = (t: number) => {
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uPhase, (((t / 1000) % this.loopSeconds()) / this.loopSeconds()) * Math.PI * 2);
      gl.uniform1f(uRib, this.ribWidth() * dpr);
      gl.uniform1f(uRef, 2.0);
      gl.uniform1f(uWarm, this.warm());
      gl.uniform1f(uGrain, this.grain());
      gl.uniform1f(uSeed, (frame++ % 64) * 7.31);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    };

    const loop = (t: number) => {
      if (visible && this.playing() && !reduced.matches && !document.hidden) draw(t);
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    resize();
    raf = requestAnimationFrame(loop);

    this.destroyRef.onDestroy(() => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    });
  }
}
