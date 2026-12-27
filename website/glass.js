/*
 * WebGL optics adapted from dashersw/liquid-glass-js, PR #1, src/container.js
 * https://github.com/dashersw/liquid-glass-js/blob/83ac222371ed74c142f864f800a47cd197f72dc2/src/container.js
 * Local changes: shared context, local textures, top-attached shape, bounded
 * Gaussian kernel, directional reflection and transparent compositing.
 *
 * MIT License
 *
 * Copyright (c) 2025 Armagan Amcalar
 * Copyright (c) 2025 Mitchell Bagot
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
(() => {
  'use strict';
  if (!window.ResizeObserver || !window.customElements) return;

  const vertex = `
    attribute vec2 a_position;
    varying vec2 v_texcoord;
    void main() {
      gl_Position = vec4(a_position, 0, 1);
      v_texcoord = vec2(a_position.x, -a_position.y)*0.5 + 0.5;
    }
  `;
  const fragment = `
    precision highp float;
    varying vec2 v_texcoord;
    uniform sampler2D u_image;
    uniform vec2 u_resolution, u_textureSize, u_containerPosition, u_pointer;
    uniform float u_borderRadius, u_shoulder;
    uniform bool u_attached;

    const float u_baseDistance = 0.1, u_edgeDistance = 0.15, u_rimDistance = 0.8;
    const float u_baseIntensity = 0.01, u_edgeIntensity = 0.023, u_rimIntensity = 0.065;
    const float u_cornerBoost = 0.02, u_rippleEffect = 0.045;

    // Function to calculate distance from rounded rectangle edge
    float roundedRectDistance(vec2 coord, vec2 size, float radius) {
      vec2 center = size * 0.5;
      vec2 pixelCoord = coord * size;
      vec2 toCorner = abs(pixelCoord - center) - (center - radius);
      float outsideCorner = length(max(toCorner, 0.0));
      float insideCorner = min(max(toCorner.x, toCorner.y), 0.0);
      return (outsideCorner + insideCorner - radius);
    }
    // Function to calculate distance from pill edge (capsule shape)
    float pillDistance(vec2 coord, vec2 size, float radius) {
      vec2 center = size * 0.5;
      vec2 pixelCoord = coord * size;

      // Proper capsule: line segment with radius
      // The capsule axis runs horizontally from (radius, center.y) to (size.x - radius, center.y)
      vec2 capsuleStart = vec2(radius, center.y);
      vec2 capsuleEnd = vec2(size.x - radius, center.y);

      // Project point onto the capsule axis (line segment)
      vec2 capsuleAxis = capsuleEnd - capsuleStart;
      float capsuleLength = length(capsuleAxis);

      if (capsuleLength > 0.0) {
        vec2 toPoint = pixelCoord - capsuleStart;
        float t = clamp(dot(toPoint, capsuleAxis) / dot(capsuleAxis, capsuleAxis), 0.0, 1.0);
        vec2 closestPointOnAxis = capsuleStart + t * capsuleAxis;
        return length(pixelCoord - closestPointOnAxis) - radius;
      } else {
        // Degenerate case: just a circle
        return length(pixelCoord - center) - radius;
      }
    }

    // The top of the Mac panel is flush with the menu. Its shoulders
    // curve out instead of rounding in. CSS clips the final Bezier path.
    float boundary(vec2 point) {
      vec2 size = u_resolution;
      float r = u_borderRadius;
      if (u_attached) {
        float side = min(point.x, size.x-point.x);
        if (point.y < u_shoulder) {
          vec2 corner = vec2(side+u_shoulder, point.y-u_shoulder);
          return length(corner)-u_shoulder;
        }
        if (point.y < size.y-r) return side;
        r *= 0.83;
      }
      if (!u_attached && r >= size.y*0.5-0.1 && size.x > size.y)
        return -pillDistance(point/size, size, r);
      return -roundedRectDistance(point/size, size, r);
    }

    void main() {
      vec2 pixel = v_texcoord * (u_resolution + vec2(2.0*u_shoulder,0.0)) - vec2(u_shoulder,0.0);
      vec2 coord = pixel / u_resolution;
      vec2 textureCoord = (u_containerPosition + pixel) / u_textureSize;
      vec2 dx = vec2(0.25,0.0);
      vec2 gradient = vec2(boundary(pixel-dx.xy)-boundary(pixel+dx.xy),
                           boundary(pixel-dx.yx)-boundary(pixel+dx.yx));
      vec2 shapeNormal = gradient / max(length(gradient), 0.001);
      float distFromEdgeShape = max(boundary(pixel), 0.0);
      float distFromLeft = coord.x;
      float distFromRight = 1.0 - coord.x;
      float distFromTop = coord.y;
      float distFromBottom = 1.0 - coord.y;
      float distFromEdge = distFromEdgeShape / min(u_resolution.x, u_resolution.y);

      // Smooth glass refraction using shape-aware normal
      float normalizedDistance = distFromEdge * min(u_resolution.x, u_resolution.y);
      float baseIntensity = 1.0 - exp(-normalizedDistance * u_baseDistance);
      float edgeIntensity = exp(-normalizedDistance * u_edgeDistance);
      float rimIntensity = exp(-normalizedDistance * u_rimDistance);

      float baseComponent = baseIntensity * u_baseIntensity;
      float totalIntensity = baseComponent + edgeIntensity * u_edgeIntensity + rimIntensity * u_rimIntensity;

      vec2 baseRefraction = shapeNormal * totalIntensity;

      float cornerProximityX = min(distFromLeft, distFromRight);
      float cornerProximityY = min(distFromTop, distFromBottom);
      float cornerDistance = max(cornerProximityX, cornerProximityY);
      float cornerNormalized = cornerDistance * min(u_resolution.x, u_resolution.y);

      float cornerBoost = exp(-cornerNormalized * 0.3) * u_cornerBoost;
      vec2 cornerRefraction = shapeNormal * cornerBoost;

      vec2 perpendicular = vec2(-shapeNormal.y, shapeNormal.x);
      float rippleEffect = sin(distFromEdge * 25.0) * u_rippleEffect * rimIntensity;
      vec2 textureRefraction = perpendicular * rippleEffect;

      vec2 totalRefraction = baseRefraction + cornerRefraction + textureRefraction;
      // Fade the centre warp into the lens to avoid seams across its axis.
      totalRefraction *= 1.0 - smoothstep(0.32, 0.5, distFromEdge);
      textureCoord += totalRefraction;
      textureCoord = 1.0 - abs(1.0 - abs(textureCoord));

      // A small Gaussian sampling kernel keeps spring frames inexpensive.
      vec3 color = vec3(0.0);
      float totalWeight = 0.0;
      vec2 blurStep = vec2(mix(2.4, 0.5, edgeIntensity)) / u_textureSize;
      for (int i=-1; i<=1; i++) {
        for (int j=-1; j<=1; j++) {
          vec2 offset = vec2(float(i),float(j));
          float weight = exp(-dot(offset,offset)*0.5);
          color += texture2D(u_image,textureCoord+offset*blurStep).rgb * weight;
          totalWeight += weight;
        }
      }
      color /= totalWeight;
      // The texture supplies reflected light. All surfaces composite the
      // same translucent lens over the live CSS backdrop, including photos.
      color = mix(color, vec3(0.035,0.035,0.11), 0.12*(1.0-0.44*edgeIntensity));

      // Bright arcs face the light. A second soft highlight appears through
      // the opposite side of the lens, with a narrow dark band in between.
      float incidence = dot(shapeNormal,normalize(vec2(-0.52,-0.85)));
      float shine = pow(abs(incidence),3.0);
      float beam = 0.55 + 0.45*cos(5.4*coord.x + 2.2*coord.y);
      float glint = (0.21 + 0.69*shine + 0.17*beam)*exp(-normalizedDistance*1.36);
      float highlight = exp(-length(pixel-u_pointer)/65.0);
      float reflection = (0.04 + 0.18*beam + 0.45*highlight)*edgeIntensity + glint;
      reflection += 0.12*highlight;
      color *= 1.0 - 0.24*exp(-abs(normalizedDistance-2.1));
      color += vec3(0.9,0.95,1.0)*reflection;
      float alpha = 0.22 + 0.48*edgeIntensity;
      gl_FragColor = vec4(color*alpha,alpha);
    }
  `;

  // One WebGL context for all sizes and all chapters. Only redraw when
  // geometry, placement or material changes. Keep DOM content above the lens.
  const buffer = document.createElement('canvas');
  const gl = buffer.getContext('webgl',{antialias:false,depth:false});
  if (!gl) return;
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  try {
    attach(gl.VERTEX_SHADER,vertex);
    attach(gl.FRAGMENT_SHADER,fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  } catch (error) {
    console.warn('WebGL unavailable, using CSS glass',error);
    return;
  }
  gl.useProgram(program);
  const location = gl.getAttribLocation(program,'a_position');
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(location);
  gl.vertexAttribPointer(location,2,gl.FLOAT,false,0,0);
  const u = {};
  for (const name of ['resolution','textureSize','containerPosition','pointer','borderRadius','shoulder','attached']) {
    u[name] = gl.getUniformLocation(program,'u_'+name);
  }

  function texture(source) {
    const image = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);
    return image;
  }

  // Reuse each section's light colours as a reflection texture. The live
  // backdrop beneath this transparent layer still follows overlapping cards.
  const skies = new Map();
  function sky(section) {
    if (skies.has(section)) return skies.get(section);
    const style = getComputedStyle(section);
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.scale(512,256);
    ctx.fillStyle = '#090b1a';
    ctx.fillRect(0,0,1,1);
    for (const [name,x,y,r,color] of [
      ['middle',.51,.55,.56,'#784ad2'],['right',.96,.54,.57,'#923693'],['left',.07,.46,.53,'#2652c9']
    ]) {
      const glow = ctx.createRadialGradient(x,y,0,x,y,r);
      glow.addColorStop(0,style.getPropertyValue('--'+name+'-glow').trim() || color);
      glow.addColorStop(1,'transparent');
      ctx.fillStyle = glow;
      ctx.fillRect(0,0,1,1);
    }
    const image = texture(canvas);
    skies.set(section,image);
    return image;
  }

  const wallpaper = new Image();
  const petals = new Image();
  let dusk, flowers;
  const surfaces = new Map();
  const hero = document.querySelector('.hero') || document.querySelector('main');
  function draw(el) {
    const item = surfaces.get(el);
    if (!item || el.inert || !el.offsetWidth || !el.offsetHeight || gl.isContextLost()) return;
    const {stage,canvas,section} = item;
    if (el.matches('.nav nav') && !matchMedia('(max-width:760px)').matches) return;
    const light = stage?.matches('.paper,.finishes');
    const backdrop = light ? flowers : dusk;
    const photo = light ? petals : wallpaper;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    // A shared dialog may sit outside the currently visible hero.
    const area = !stage && section === hero && !hero.offsetWidth ? document.querySelector('.day') : section;
    const box = (stage || area).getBoundingClientRect();
    const attached = el.matches('.island-surface,.lyric-island');
    const width = stage ? rect.width : el.offsetWidth;
    const height = stage ? rect.height : el.offsetHeight;
    const scale = width/el.offsetWidth;
    const radius = Math.min(parseFloat(style.borderBottomLeftRadius)*scale,width/2,height/2);
    const shoulder = (parseFloat(style.getPropertyValue('--shoulder')) || 0)*scale;
    const resolution = Math.min(devicePixelRatio,2,1120/(width+2*shoulder),680/height);
    const w = Math.max(1, Math.round((width+2*shoulder)*resolution));
    const h = Math.max(1, Math.round(height*resolution));
    if (buffer.width < w) buffer.width = Math.max(w,640);
    if (buffer.height < h) buffer.height = Math.max(h,260);
    gl.viewport(0,0,w,h);
    gl.bindTexture(gl.TEXTURE_2D,stage && backdrop ? backdrop : sky(area));
    let tw = box.width, th = box.height, x = rect.left-box.left, y = rect.top-box.top;
    if (stage && backdrop) {
      // Match CSS background-size: cover and each desktop's crop.
      const bg = getComputedStyle(stage);
      const fit = Math.max(stage.clientWidth/photo.width,stage.clientHeight/photo.height);
      tw = photo.width*fit;
      th = photo.height*fit;
      x += (tw-stage.clientWidth)*parseFloat(bg.backgroundPositionX)/100;
      y += (th-stage.clientHeight)*parseFloat(bg.backgroundPositionY)/100-stage.clientTop;
    } else if (stage) {
      // Reflect the lit part of the section, including on top-aligned islands.
      y = (th-height)*.36 + y*.3;
    }
    gl.uniform2f(u.resolution,width,height);
    gl.uniform2f(u.pointer,item.x-rect.left,item.y-rect.top);
    gl.uniform2f(u.textureSize,tw,th);
    gl.uniform2f(u.containerPosition,x,y);
    gl.uniform1f(u.borderRadius,radius);
    gl.uniform1f(u.shoulder,shoulder);
    gl.uniform1i(u.attached,attached);
    gl.drawArrays(gl.TRIANGLES,0,3);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,w,h);
    ctx.drawImage(buffer,0,buffer.height-h,w,h,0,0,w,h);
    if (!el.classList.contains('liquid')) el.classList.add('liquid');
  }

  const observer = new ResizeObserver(entries => {
    const changed = new Set();
    for (const {target} of entries) {
      if (surfaces.has(target)) changed.add(target);
      else for (const [el,item] of surfaces) {
        if ((item.stage || item.section) === target) changed.add(el);
      }
    }
    changed.forEach(draw);
  });
  const movement = new MutationObserver(records => {
    for (const el of new Set(records.map(r=>r.target))) draw(el);
  });
  function watch(el) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    canvas.className = 'refraction';
    const stage = el.matches('button') ? null : el.closest('.display,.lyric-stage,.lockscreen,.paper,.finishes');
    const section = el.closest('section') || hero;
    surfaces.set(el,{canvas,stage,section,x:-1000,y:-1000});
    // Content outside <summary> is hidden in a closed <details>.
    (el.querySelector(':scope > summary') || el).prepend(canvas);
    observer.observe(el);
    observer.observe(stage || section);
    if (el.matches('.capsule,.hero-lyric,.shot-card')) {
      movement.observe(el,{attributes:true,attributeFilter:['style','class','inert']});
    }
  }
  class GlassSurface extends HTMLElement {
    connectedCallback() {watch(this);}
    disconnectedCallback() {
      observer.unobserve(this);
      surfaces.get(this)?.canvas.remove();
      surfaces.delete(this);
    }
  }
  customElements.define('glass-surface',GlassSurface);
  // Leave native links and buttons intact for keyboard and assistive input.
  document.querySelectorAll([
    '.glass:not(glass-surface)', '.get', '.primary', 'details', '.nav nav',
    '.transport button', '.lyric-options button', '.lyric-tools button',
    '.timing [data-adjust]', '.sources button', '.selection'
  ].join(',')).forEach(watch);

  // A moving light is only needed while the pointer passes over glass.
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let pending = 0;
  const highlights = new Set();
  function illuminate(el,x,y) {
    const item = surfaces.get(el);
    if (!item) return;
    item.x = x;
    item.y = y;
    highlights.add(el);
    if (!pending) pending = requestAnimationFrame(() => {
      highlights.forEach(draw);
      highlights.clear();
      pending = 0;
    });
  }
  for (const el of surfaces.keys()) {
    const target = el.closest('.island') || el;
    if (el.closest('.mobile-only')) {
      el.addEventListener('glint', e => illuminate(el,...e.detail));
    }
    target.addEventListener('pointermove',event => {
      if (event.pointerType === 'mouse' && !reduced.matches) illuminate(el,event.clientX,event.clientY);
    });
    target.addEventListener('pointerleave',() => illuminate(el,-1000,-1000));
  }
  // The phone's light scenes reflect the same crop as their flower wallpaper.
  const phone = matchMedia('(max-width: 760px)');
  // Only shared sections can have two sets of light colours.
  phone.addEventListener('change', () => {
    for (const section of document.querySelectorAll('#gallery,#players,#install')) {
      if (skies.has(section)) {
        gl.deleteTexture(skies.get(section));
        skies.delete(section);
      }
    }
    for (const el of surfaces.keys()) draw(el);
  });
  function loadPetals() {
    if (phone.matches && !petals.src && document.querySelector('.paper')) {
      petals.src = 'assets/wallpapers/petals.webp';
    }
  }
  petals.onload = () => {
    try { flowers = texture(petals); }
    catch { return; }
    for (const [el,item] of surfaces) if (item.stage?.matches('.paper,.finishes')) draw(el);
  };
  if (window.location.protocol !== 'file:') {
    loadPetals();
    phone.addEventListener('change', loadPetals);
  }
  wallpaper.onload = () => {
    try { dusk = texture(wallpaper); }
    catch { return; } // Keep the same section reflection used by the buttons.
    for (const [el,item] of surfaces) if (item.stage) draw(el);
  };
  if (location.protocol !== 'file:' && document.querySelector('.display')) wallpaper.src = 'assets/wallpapers/dusk.jpg';
  buffer.addEventListener('webglcontextlost',() => {
    for (const el of surfaces.keys()) el.classList.remove('liquid');
  });
})();
