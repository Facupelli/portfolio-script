export function bindControls(win: HTMLElement, request: () => void) {
  const target = { x: 0, y: 0 };
  function clamp(t: number) {
    return Math.max(-1, Math.min(1, t));
  }
  function look(e: PointerEvent) {
    let r = win.getBoundingClientRect();
    target.x = clamp(((e.clientX - r.left) / r.width - 0.5) * 2.24);
    target.y = clamp((0.5 - (e.clientY - r.top) / r.height) * 2.24);
    request();
  }
  win.onpointerdown = (e) => {
    win.setPointerCapture(e.pointerId);
    look(e);
  };
  win.onpointermove = look;
  win.onpointerleave = (e) => {
    if (e.pointerType === "mouse") {
      target.x = target.y = 0;
      request();
    }
  };
  win.onkeydown = (e) => {
    if (e.key === "Home") target.x = target.y = 0;
    else if (e.key === "ArrowLeft") target.x = clamp(target.x - 0.25);
    else if (e.key === "ArrowRight") target.x = clamp(target.x + 0.25);
    else if (e.key === "ArrowUp") target.y = clamp(target.y + 0.25);
    else if (e.key === "ArrowDown") target.y = clamp(target.y - 0.25);
    else return;
    e.preventDefault();
    request();
  };
  return target;
}
