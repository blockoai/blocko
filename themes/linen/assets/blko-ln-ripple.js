// Linen's signature: the water in the opening photo moves. The pointer leaves a wake; a touch screen gets one sweep.
// The real <img> stays underneath (LCP, fallback). Runs only with .ln-motion on <html>, and never with data saver,
// low memory or no WebGL. The loop sleeps when the waves have died or the photo is off screen.
const DROPS = 16;
const LIFE = 3.2;
const VERTEX = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `precision mediump float;
uniform sampler2D photo;uniform vec2 size;uniform vec4 fit;uniform vec4 drops[${DROPS}];uniform float strength;varying vec2 v;
void main(){
  float ratio=size.x/size.y;vec2 bend=vec2(0.);float crest=0.;
  for(int i=0;i<${DROPS};i++){
    vec4 d=drops[i];if(d.w<=0.)continue;
    vec2 away=(v-d.xy)*vec2(ratio,1.);float far=length(away);
    float front=far-d.z*.3;
    float wave=sin(front*46.)*exp(-front*front*34.)*exp(-d.z*1.25)*d.w;
    bend+=away/max(far,1e-4)*wave;crest+=wave;
  }
  bend.x/=ratio;
  gl_FragColor=vec4(texture2D(photo,fit.xy*(v+bend*strength)+fit.zw).rgb+crest*.07,1.);
}`;

if (!customElements.get('blko-ln-ripple')) {
  customElements.define('blko-ln-ripple', class extends HTMLElement {
    connectedCallback() {
      this.off = new AbortController();
      const go = () => setTimeout(() => this.#start(), 700);
      if (document.readyState === 'complete') go();
      else addEventListener('load', go, { once: true, signal: this.off.signal });
    }

    disconnectedCallback() { this.#stop(); }

    async #start() {
      const img = this.querySelector('img');
      if (!img || this.canvas || this.off.signal.aborted) return;
      const reduced = matchMedia('(prefers-reduced-motion: reduce)');
      if (!document.documentElement.classList.contains('ln-motion') || reduced.matches) return;
      if (navigator.connection?.saveData || navigator.deviceMemory <= 2) return;
      try { await img.decode(); } catch { return; }
      if (this.off.signal.aborted) return;

      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power' });
      if (!gl) return;
      Object.assign(this, { img, canvas, gl, drops: [], born: performance.now(), visible: true });
      const signal = this.off.signal;
      const shader = (type, source) => {
        const made = gl.createShader(type);
        gl.shaderSource(made, source);
        gl.compileShader(made);
        return made;
      };
      const program = gl.createProgram();
      gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
      gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return this.#stop();
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const spot = gl.getAttribLocation(program, 'p');
      gl.enableVertexAttribArray(spot);
      gl.vertexAttribPointer(spot, 2, gl.FLOAT, false, 0, 0);
      this.at = Object.fromEntries(['size', 'fit', 'drops', 'strength'].map(name => [name, gl.getUniformLocation(program, name)]));
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      // A photo from another origin cannot be read; the plain photo stays.
      try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); } catch { return this.#stop(); }
      gl.uniform1f(this.at.strength, 0.045);

      canvas.setAttribute('aria-hidden', 'true');
      this.append(canvas);
      this.sizer = new ResizeObserver(() => this.#size());
      this.sizer.observe(this);
      this.watcher = new IntersectionObserver(([entry]) => { this.visible = entry.isIntersecting; this.#wake(); });
      this.watcher.observe(this);
      canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); this.#stop(); }, { signal });
      reduced.addEventListener('change', () => this.#stop(), { signal });
      this.#size();

      const area = this.closest('section') || this;
      if (matchMedia('(pointer: coarse)').matches) return this.#sweep();
      this.#drop(0.28, 0.74, 0.9);
      let last = null;
      area.addEventListener('pointermove', event => {
        if (event.pointerType === 'touch') return;
        const box = this.getBoundingClientRect();
        const x = (event.clientX - box.left) / box.width, y = (event.clientY - box.top) / box.height, t = performance.now();
        const moved = last ? Math.hypot((x - last.x) * box.width / box.height, y - last.y) : 1;
        if (last && (moved < 0.02 || t - last.t < 30)) return;
        this.#drop(x, y, last ? Math.min(1, 0.35 + moved / Math.max(16, t - last.t) * 40) : 0.5);
        last = { x, y, t };
      }, { signal });
      area.addEventListener('pointerleave', () => { last = null; }, { signal });
    }

    // Touch: drops run once along the waterline.
    #sweep() {
      for (let i = 0; i <= 12; i++) setTimeout(() => this.#drop(0.02 + 0.4 * i / 12, 0.86 - 0.14 * Math.sin(Math.PI * i / 12), 0.3), i * 110);
    }

    #drop(x, y, force) {
      if (!this.gl) return;
      this.drops.push({ x, y, force, t: performance.now() });
      if (this.drops.length > DROPS) this.drops.shift();
      this.#wake();
    }

    #size() {
      const { gl, canvas, img } = this;
      if (!gl) return;
      const dense = Math.min(devicePixelRatio || 1, 1.5);
      // Layout size: the settle animation scales this element.
      const w = Math.max(1, Math.round(this.offsetWidth * dense)), h = Math.max(1, Math.round(this.offsetHeight * dense));
      if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(this.at.size, w, h);
      // Same crop as object-fit: cover with the photo's object-position.
      const box = w / h, own = img.naturalWidth / img.naturalHeight;
      const [px = 0.5, py = 0.5] = getComputedStyle(img).objectPosition.split(' ').map(part => part.endsWith('%') ? parseFloat(part) / 100 : 0.5);
      const sx = box > own ? 1 : box / own, sy = box > own ? own / box : 1;
      gl.uniform4f(this.at.fit, sx, sy, (1 - sx) * px, (1 - sy) * py);
      this.#wake();
    }

    #wake() { if (!this.frame && this.gl && this.visible) this.frame = requestAnimationFrame(() => this.#draw()); }

    #draw() {
      this.frame = 0;
      const { gl, canvas } = this;
      if (!gl) return;
      const now = performance.now();
      this.drops = this.drops.filter(drop => now - drop.t < LIFE * 1000);
      const data = new Float32Array(DROPS * 4);
      this.drops.forEach((drop, i) => data.set([drop.x, drop.y, (now - drop.t) / 1000, drop.force], i * 4));
      gl.uniform4fv(this.at.drops, data);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      canvas.dataset.on = '';
      if (this.drops.length) this.#wake();
    }

    #stop() {
      this.off?.abort();
      cancelAnimationFrame(this.frame);
      this.sizer?.disconnect();
      this.watcher?.disconnect();
      const gl = this.gl;
      this.gl = null;
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      this.canvas?.remove();
      this.canvas = null;
    }
  });
}
