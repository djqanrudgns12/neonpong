// Swept AABB & Continuous Collision Detection (CCD) for anti-tunneling

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface RayHit {
  hit: boolean;
  time: number;
  normalX: number;
  normalY: number;
}

export function sweepAABB(
  box: Box,
  vx: number,
  vy: number,
  target: Box
): RayHit {
  let invEntryX: number;
  let invEntryY: number;
  let invExitX: number;
  let invExitY: number;

  if (vx > 0) {
    invEntryX = target.x - (box.x + box.w);
    invExitX = target.x + target.w - box.x;
  } else {
    invEntryX = target.x + target.w - box.x;
    invExitX = target.x - (box.x + box.w);
  }

  if (vy > 0) {
    invEntryY = target.y - (box.y + box.h);
    invExitY = target.y + target.h - box.y;
  } else {
    invEntryY = target.y + target.h - box.y;
    invExitY = target.y - (box.y + box.h);
  }

  const entryX = vx === 0 ? -Infinity : invEntryX / vx;
  const entryY = vy === 0 ? -Infinity : invEntryY / vy;
  const exitX = vx === 0 ? Infinity : invExitX / vx;
  const exitY = vy === 0 ? Infinity : invExitY / vy;

  const entryTime = Math.max(entryX, entryY);
  const exitTime = Math.min(exitX, exitY);

  if (entryTime > exitTime || (entryX < 0 && entryY < 0) || entryX > 1 || entryY > 1) {
    return { hit: false, time: 1.0, normalX: 0, normalY: 0 };
  }

  let normalX = 0;
  let normalY = 0;
  if (entryX > entryY) {
    normalX = invEntryX < 0 ? 1 : -1;
  } else {
    normalY = invEntryY < 0 ? 1 : -1;
  }

  return { hit: true, time: Math.max(0, entryTime), normalX, normalY };
}
