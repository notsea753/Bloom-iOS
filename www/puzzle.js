
/* BLOOM 2.1 - MERGE PHOTO PUZZLE ENGINE */

"use strict";

(() => {
  const ALLOWED_COUNTS = [9, 16, 25, 36, 64, 100, 144, 196, 256];
  const RATIO = 3 / 4;

  function loadImage(source) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(
        new Error("Fotoğraf yüklenemedi.")
      );
      image.src = source;
    });
  }

  function cropPhoto(image) {
    const canvas = document.createElement("canvas");

    const iw = image.naturalWidth;
    const ih = image.naturalHeight;

    let sw = iw;
    let sh = ih;

    if (iw / ih > RATIO) {
      sw = ih * RATIO;
    } else {
      sh = iw / RATIO;
    }

    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;

    const unit = Math.max(
      1,
      Math.floor(Math.min(sw / 3, sh / 4, 600))
    );

    canvas.width = unit * 3;
    canvas.height = unit * 4;

    const ctx = canvas.getContext("2d");

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    ctx.drawImage(
      image,
      sx, sy, sw, sh,
      0, 0,
      canvas.width,
      canvas.height
    );

    return canvas.toDataURL("image/jpeg", 0.95);
  }

  function randomOrder(count) {
    const order = Array.from(
      { length: count },
      (_, i) => i
    );

    do {
      for (let i = count - 1; i > 0; i--) {
        const j = Math.floor(
          Math.random() * (i + 1)
        );

        [order[i], order[j]] =
          [order[j], order[i]];
      }
    } while (
      order.every((id, i) => id === i)
    );

    return order;
  }

  function validOrder(order, count) {
    return (
      Array.isArray(order) &&
      order.length === count &&
      new Set(order).size === count &&
      order.every(id =>
        Number.isInteger(id) &&
        id >= 0 &&
        id < count
      )
    );
  }

  async function start(options) {
    const {
      board,
      image: source,
      pieces,
      order: savedOrder,
      bonds: savedBonds,
      onChange,
      onSound,
      onComplete
    } = options;

    if (
      !board ||
      !source ||
      !ALLOWED_COUNTS.includes(pieces)
    ) {
      throw new Error("Geçersiz puzzle ayarları.");
    }

    const originalImage = await loadImage(source);
    const photo = cropPhoto(originalImage);

    const columns = Math.sqrt(pieces);
    const rows = columns;

    const resuming = validOrder(savedOrder, pieces);
    let order = resuming ? [...savedOrder] : Array.from({length: pieces}, (_, i) => i);
    let introducing = !resuming;
    const bondKey = (a,b) => `${Math.min(a,b)}:${Math.max(a,b)}`;
    const bonds = new Set(resuming && Array.isArray(savedBonds) ? savedBonds.filter(v => typeof v === 'string') : []);
    // Remove only bonds whose pieces no longer share their correct edge.
    function pruneBonds() {
      const pos = new Map(order.map((id, slot) => [id, slot]));
      for (const key of bonds) {
        const [a,b] = key.split(':').map(Number);
        const p = pos.get(a), q = pos.get(b);
        const dx = b % columns - a % columns;
        const dy = Math.floor(b / columns) - Math.floor(a / columns);
        if (p === undefined || q === undefined || Math.abs(dx)+Math.abs(dy)!==1 ||
            q % columns - p % columns !== dx ||
            Math.floor(q / columns)-Math.floor(p / columns)!==dy) bonds.delete(key);
      }
    }
    function joinMoved(ids) {
      const moved = new Set(ids);
      let added = 0;
      for (let p=0;p<pieces;p++) {
        const a=order[p];
        for (const [dx,dy] of [[1,0],[0,1]]) {
          const x=p%columns+dx,y=Math.floor(p/columns)+dy;
          if(x>=columns||y>=rows) continue;
          const b=order[y*columns+x];
          if(moved.has(a)===moved.has(b)) continue;
          if(b%columns-a%columns!==dx || Math.floor(b/columns)-Math.floor(a/columns)!==dy) continue;
          const key=bondKey(a,b);
          if(!bonds.has(key)){bonds.add(key);added++;}
        }
      }
      return added;
    }

    const history = [];
    function remember() { history.push({order: [...order], bonds: [...bonds]}); }
    function canUndo() { return !destroyed && !completed && !introducing && !hintBusy && !drag && history.length > 0; }
    function undo() {
      if (!canUndo()) return false;
      const previous = history.pop();
      order = previous.order;
      bonds.clear();
      previous.bonds.forEach(key => bonds.add(key));
      render(true);
      notifyChange('undo');
      sound('swap');
      return true;
    }
    let destroyed = false;
    let completed = false;
    let drag = null;
    let tileWidth = 0;
    let tileHeight = 0;
    let completionTimer = null;
    let hintTimer = null, hintBusy = false;

    const tiles = [];

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    board.replaceChildren();
    board.classList.remove("completed");

    board.style.position = "relative";
    board.style.touchAction = "none";
    board.style.userSelect = "none";
    board.style.webkitUserSelect = "none";
    board.style.overflow = "visible";
    board.style.backgroundImage = "none";
    board.style.aspectRatio = "3 / 4";

    /* PREVIEW SYNCHRONIZATION */

    const preview = document.getElementById(
      "original-photo"
    );

    const previewButton = document.getElementById(
      "preview-button"
    );

    function syncPreview() {
      if (!destroyed && preview) {
        preview.src = photo;
      }
    }

    function updatePreview() {
      queueMicrotask(syncPreview);
    }

    syncPreview();

    previewButton?.addEventListener(
      "click",
      updatePreview
    );

    /* AUDIO AND SAVE */

    function sound(name) {
      if (typeof onSound === "function") {
        onSound(name);
      }
    }

    function notifyChange(kind) {
      if (typeof onChange === "function") {
        onChange([...order], kind);
      }
    }

    /* TILE CREATION */

    for (let id = 0; id < pieces; id++) {
      const tile = document.createElement("button");

      tile.type = "button";
      tile.className = "puzzle-tile";
      tile.dataset.tile = String(id);
      tile.draggable = false;

      tile.setAttribute(
        "aria-label",
        `Puzzle parçası ${id + 1}`
      );

      tile.style.position = "absolute";
      tile.style.left = "0";
      tile.style.top = "0";
      tile.style.margin = "0";
      tile.style.padding = "0";

      tile.style.backgroundImage =
        `url("${photo}")`;

      tile.style.backgroundSize =
        `${columns * 100}% ${rows * 100}%`;

      const col = id % columns;
      const row = Math.floor(id / columns);

      tile.style.backgroundPosition =
        `${col / (columns - 1) * 100}% ` +
        `${row / (rows - 1) * 100}%`;

      tile.style.backgroundRepeat = "no-repeat";
      tile.style.backgroundOrigin = "border-box";
      tile.style.touchAction = "none";
      tile.style.webkitTouchCallout = "none";

      tile.addEventListener(
        "pointerdown", pointerDown
      );

      tile.addEventListener(
        "pointermove", pointerMove
      );

      tile.addEventListener(
        "pointerup", pointerUp
      );

      tile.addEventListener(
        "pointercancel", pointerCancel
      );

      tile.addEventListener(
        "lostpointercapture", pointerCancel
      );

      tile.addEventListener(
        "contextmenu",
        event => event.preventDefault()
      );

      tile.addEventListener(
        "dragstart",
        event => event.preventDefault()
      );

      tiles.push(tile);
      board.appendChild(tile);
    }

    /* STANDARD RESPONSIVE BOARD */

    function resizeBoard() {
      if (destroyed) return;

      if (drag) cancelDrag();

      const parent = board.parentElement;

      const availableWidth = Math.min(
        440,
        Math.max(
          1,
          (parent?.clientWidth ||
            window.innerWidth) - 24
        )
      );

      const viewportHeight =
        window.visualViewport?.height ||
        window.innerHeight;

      const availableHeight = Math.max(
        160,
        viewportHeight - 220
      );

      const width = Math.min(
        availableWidth,
        availableHeight * RATIO
      );

      const height = width / RATIO;

      board.style.width = `${width}px`;
      board.style.height = `${height}px`;

      tileWidth = width / columns;
      tileHeight = height / rows;

      tiles.forEach(tile => {
        tile.style.width = `${tileWidth}px`;
        tile.style.height = `${tileHeight}px`;
      });

      render(false);
    }

    /* TILE POSITIONING */

    function positionFor(slot) {
      return {
        x: (slot % columns) * tileWidth,
        y: Math.floor(slot / columns) * tileHeight
      };
    }

    function render(animate = true, duration = 150) {
      if (destroyed) return;

      order.forEach((id, slot) => {
        const tile = tiles[id];
        const pos = positionFor(slot);

        tile.style.transition =
          animate && !reducedMotion
            ? `transform ${duration}ms ease`
            : "none";

        tile.style.transform =
          `translate3d(${pos.x}px, ${pos.y}px, 0)`;

        tile.dataset.slot = String(slot);
        tile.style.zIndex = "1";
      });
      seams();
    }

    /* Connected groups are derived from the saved permutation. */
    function groupsFor(layout, potential = false) {
      const seen = new Set(), groups = [];
      for (let slot=0; slot<pieces; slot++) {
        if (seen.has(slot)) continue;
        const group=[slot]; seen.add(slot);
        for(let k=0;k<group.length;k++) {
          const p=group[k], id=layout[p];
          for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {
            const x=p%columns+dx,y=Math.floor(p/columns)+dy;
            const ix=id%columns+dx,iy=Math.floor(id/columns)+dy;
            if(x<0||x>=columns||y<0||y>=rows||ix<0||ix>=columns||iy<0||iy>=rows) continue;
            const q=y*columns+x;
            if(!seen.has(q)&&layout[q]===iy*columns+ix&&(potential||bonds.has(bondKey(id,layout[q])))){seen.add(q);group.push(q);}
          }
        }
        groups.push(group);
      }
      return groups;
    }
    function seams() {
      for(const g of groupsFor(order)) {
        const set=new Set(g);
        for(const p of g) {
          const edges=[];
          if(!set.has(p-columns)) edges.push('inset 0 1px 0 #ffffffaa');
          if(!set.has(p+columns)) edges.push('inset 0 -1px 0 #ffffffaa');
          if(p%columns===0||!set.has(p-1)) edges.push('inset 1px 0 0 #ffffffaa');
          if(p%columns===columns-1||!set.has(p+1)) edges.push('inset -1px 0 0 #ffffffaa');
          tiles[order[p]].style.boxShadow=edges.join(',')||'none';
        }
      }
    }
    function proposal(group, dx, dy, anchor = null) {
      if(!dx&&!dy) return null;
      const map=new Map(), targets=new Set();
      for(const p of group){
        const x=p%columns+dx,y=Math.floor(p/columns)+dy;
        if(x<0||x>=columns||y<0||y>=rows) {
          if(anchor === null || p === anchor) return null;
          continue;
        }
        const q=y*columns+x; map.set(p,q);targets.add(q);
      }
      const next=[...order];
      for(const [p,q] of map) next[q]=order[p];
      for(const p of map.keys()) if(!targets.has(p)) {
        let q=p; while(map.has(q)) q=map.get(q);
        next[p]=order[q];
      }
      return next;
    }
    function pointerDown(event) {
      if(destroyed||completed||introducing||hintBusy||drag||!event.isPrimary||event.button!==0)return;
      event.preventDefault();
      const tile=event.currentTarget, slot=order.indexOf(Number(tile.dataset.tile));
      const group=groupsFor(order).find(g=>g.includes(slot));
      drag={tile,slot,group,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY};
      const selected = new Set(group);
      const frame = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      frame.setAttribute("width", String(tileWidth * columns));
      frame.setAttribute("height", String(tileHeight * rows));
      frame.style.cssText = "position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:31;filter:drop-shadow(0 2px 2px rgba(20,40,60,.65))";
      let path = "";
      for (const p of group) {
        const {x,y} = positionFor(p), w = tileWidth, h = tileHeight;
        if (p < columns || !selected.has(p-columns)) path += `M${x},${y}h${w}`;
        if (p % columns === columns-1 || !selected.has(p+1)) path += `M${x+w},${y}v${h}`;
        if (p >= pieces-columns || !selected.has(p+columns)) path += `M${x},${y+h}h${w}`;
        if (p % columns === 0 || !selected.has(p-1)) path += `M${x},${y}v${h}`;
      }
      for (const [color,width] of [["#65491c",5],["#ffda70",3]]) {
        const edge = document.createElementNS("http://www.w3.org/2000/svg", "path");
        edge.setAttribute("d",path); edge.setAttribute("fill","none");
        edge.setAttribute("stroke",color); edge.setAttribute("stroke-width",String(width));
        edge.setAttribute("stroke-linecap","round"); frame.appendChild(edge);
      }
      drag.frame = frame;
      board.appendChild(frame);
      order.forEach((id,p)=>{const t=tiles[id]; if(selected.has(p)){t.style.zIndex='30';t.style.transition='none';}else{t.style.opacity='0.72';}});
      try{tile.setPointerCapture(event.pointerId);}catch{}
      sound('pickup');
    }
    function pointerMove(event){
      if(!drag||event.pointerId!==drag.pointerId)return;
      event.preventDefault();
      const dx=event.clientX-drag.startX,dy=event.clientY-drag.startY;
      drag.frame.style.transform=`translate3d(${dx}px,${dy}px,0)`;
      for(const p of drag.group){const pos=positionFor(p);tiles[order[p]].style.transform=`translate3d(${pos.x+dx}px,${pos.y+dy}px,0)`;}
    }
    function pointerUp(event){
      if(!drag||event.pointerId!==drag.pointerId)return;
      const d=drag;event.preventDefault();
      const next=proposal(d.group,Math.round((event.clientX-d.startX)/tileWidth),Math.round((event.clientY-d.startY)/tileHeight),d.slot);
      releaseDrag();
      if(!next){render(true);return;}
      remember();
      const moved=d.group.filter(p=>next.indexOf(order[p])!==p && (p%columns+Math.round((event.clientX-d.startX)/tileWidth))>=0 && (p%columns+Math.round((event.clientX-d.startX)/tileWidth))<columns && (Math.floor(p/columns)+Math.round((event.clientY-d.startY)/tileHeight))>=0 && (Math.floor(p/columns)+Math.round((event.clientY-d.startY)/tileHeight))<rows).map(p=>order[p]);order=next;pruneBonds();const joined=joinMoved(moved);render(true);notifyChange('move');
      const correctPlacement = moved.some(id => order[id] === id);
      sound(joined || correctPlacement ? 'correct' : 'swap');
      if(order.every((id,p)=>id===p)){finishPuzzle();return;}
    }
    function releaseDrag(){if(!drag)return;const d=drag;drag=null;d.frame?.remove();tiles.forEach(t=>{t.style.opacity="";});try{if(d.tile.hasPointerCapture(d.pointerId))d.tile.releasePointerCapture(d.pointerId);}catch{}}
    function cancelDrag(){if(!drag)return;releaseDrag();render(true);}
    function pointerCancel(event){if(drag&&event.pointerId===drag.pointerId)cancelDrag();}

    /* COMPLETION */

    function finishPuzzle() {
      if (completed || destroyed) return;

      completed = true;
      cancelDrag();

      completionTimer = setTimeout(() => {
        if (destroyed) return;

        board.classList.add("completed");

        board.style.backgroundImage =
          `url("${photo}")`;

        board.style.backgroundSize = "100% 100%";
        board.style.backgroundPosition = "center";
        board.style.backgroundRepeat = "no-repeat";
        board.style.overflow = "hidden";

        tiles.forEach(tile => {
          tile.style.pointerEvents = "none";
          tile.style.transition =
            reducedMotion
              ? "none"
              : "opacity 250ms ease";

          tile.style.opacity = "0";
        });

        if (typeof onComplete === "function") {
          onComplete();
        }
      }, reducedMotion ? 0 : 180);
    }

    /* SHUFFLE */

    function hint(){
      if(destroyed||completed||introducing||hintBusy||drag)return false;
      const groups=groupsFor(order);let best=null,bestMoved=[],score=0;
      for(const g of groups){
        const p=g[0],id=order[p];
        const next=proposal(g,id%columns-p%columns,Math.floor(id/columns)-Math.floor(p/columns));
        if(!next)continue;
        const gain=groupsFor(order,true).length-groupsFor(next,true).length;
        const correct=next.filter((v,i)=>v===i).length-order.filter((v,i)=>v===i).length;
        if(gain*pieces+correct>score){score=gain*pieces+correct;best=next;bestMoved=g.map(p=>order[p]);}
      }
      if(!best)return false;
      hintBusy=true;
      const changed=order.filter((id,p)=>best[p]!==id);
      for(const id of changed){tiles[id].style.boxShadow='inset 0 0 0 2px #ffbd24';tiles[id].style.zIndex='30';}
      hintTimer=setTimeout(()=>{
        if(destroyed)return;
        remember();
        order=best;pruneBonds();joinMoved(bestMoved);render(true,1000);
        for(const id of changed){tiles[id].style.boxShadow='inset 0 0 0 2px #ffbd24';tiles[id].style.zIndex='30';}
        notifyChange('hint');sound('correct');
        hintTimer=setTimeout(()=>{if(destroyed)return;hintBusy=false;render(false);if(order.every((id,p)=>id===p))finishPuzzle();},reducedMotion?0:1050);
      },reducedMotion?0:450);
      return true;
    }

    /* CLEANUP */

    function destroy() {
      if (destroyed) return;

      cancelDrag();
      destroyed = true;

      clearTimeout(completionTimer);
      clearTimeout(hintTimer);

      window.removeEventListener(
        "resize", resizeBoard
      );

      window.visualViewport?.removeEventListener(
        "resize", resizeBoard
      );

      previewButton?.removeEventListener(
        "click", updatePreview
      );

      board.replaceChildren();
      board.classList.remove("completed");
      board.style.backgroundImage = "none";
      board.style.overflow = "visible";
    }

    /* INITIALIZE */

    pruneBonds();
    resizeBoard();

    window.addEventListener(
      "resize", resizeBoard
    );

    window.visualViewport?.addEventListener(
      "resize", resizeBoard
    );

    if (introducing) {
      const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
      const previewLayer = document.createElement("img");
      previewLayer.src = source;
      previewLayer.alt = "";
      previewLayer.style.cssText = "position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:white;z-index:40;pointer-events:none;border-radius:12px";
      tiles.forEach(tile => { tile.style.boxShadow = "none"; tile.disabled = true; });
      board.appendChild(previewLayer);
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      await wait(500);
      previewLayer.remove();
      tiles.forEach(tile => { tile.style.boxShadow = ""; });
      order = randomOrder(pieces);
      render(true, 500);
      sound("shuffle");
      await wait(500);
      introducing = false;
      tiles.forEach(tile => { tile.disabled = false; });
    }

    return {
      getOrder() {
        return [...order];
      },
      getBonds() { return [...bonds]; },
      hint,
      undo,
      canUndo,
      destroy
    };
  }

  window.BloomPuzzle = { start };

})();
