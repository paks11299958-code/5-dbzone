// Selected floors fit the viewport. Walking keeps the original world coordinates.
export function createFloorLayout(rooms, floor, compact) {
  const members = rooms.filter(room => room.floor === Number(floor));
  const width = compact ? 800 : 1440;
  const height = compact ? 800 : 400;
  const columns = compact ? 2 : members.length;
  const cellWidth = width / columns;
  const cells = members.map((room, index) => {
    const row = compact ? Math.floor(index / 2) : 0;
    const column = compact && row === 1 ? 1 - index % 2 : index % columns;
    const x = column * cellWidth, y = row * 400;
    const previous = members[index - 1], next = members[index + 1];
    const left = previous ? (previous.x + room.x) / 2 : 155;
    const right = next ? (next.x + room.x) / 2 : 1295;
    const top = {1: 592, 2: 395, 3: 170}[floor];
    const bottom = {1: 790, 2: 566, 3: 370}[floor];
    return {room, x, y, width: cellWidth, labelX: x + cellWidth / 2,
      labelY: y + 30, footX: x + cellWidth / 2, footY: y + 365,
      crop: `${left} ${top} ${right - left} ${bottom - top}`};
  });
  return {width, height, compact, cells};
}

export function floorPosition(layout, sourceX) {
  const cells = layout.cells;
  if (sourceX <= cells[0].room.x) return {x: cells[0].footX, y: cells[0].footY};
  if (sourceX >= cells.at(-1).room.x) return {x: cells.at(-1).footX, y: cells.at(-1).footY};
  const end = cells.findIndex(cell => cell.room.x >= sourceX);
  const a = cells[end - 1], b = cells[end];
  const fraction = (sourceX - a.room.x) / (b.room.x - a.room.x);
  const points = [{x: a.footX, y: a.footY}];
  if (a.y !== b.y) points.push({x: layout.width - 45, y: a.footY}, {x: layout.width - 45, y: b.footY});
  points.push({x: b.footX, y: b.footY});
  const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
  let remaining = fraction * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i] || i === lengths.length - 1) {
      const t = remaining / lengths[i];
      return {x: points[i].x + (points[i + 1].x - points[i].x) * t,
        y: points[i].y + (points[i + 1].y - points[i].y) * t};
    }
    remaining -= lengths[i];
  }
}

export function paintFloor(layout, group, make, imageHref, visit, overview) {
  group.replaceChildren();
  group.append(make('rect', {width: layout.width, height: layout.height, fill: '#efe5d6'}));
  for (const cell of layout.cells) {
    const image = make('svg', {x: cell.x + 8, y: cell.y + 55, width: cell.width - 16,
      height: 267, viewBox: cell.crop, preserveAspectRatio: 'xMidYMid slice', class: 'floor-room-art', 'data-floor-room': cell.room.id});
    image.append(make('image', {href: imageHref, width: 1536, height: 1024}));
    image.addEventListener('click', () => visit(cell.room));
    group.append(image);
    group.append(make('path', {d: `M ${cell.x + 8} ${cell.y + 335} H ${cell.x + cell.width - 8}`, stroke: '#cbb798', 'stroke-width': 2}));
  }
  if (layout.compact && layout.cells.length === 3) {
    const stairs = make('svg', {x: 0, y: 400, width: 400, height: 400, viewBox: '0 0 400 400', role: 'button', tabindex: 0, 'aria-label': '계단과 전체 사옥 보기', class: 'floor-stairs'});
    stairs.append(make('rect', {width: 400, height: 400, fill: 'transparent'}));
    const image = make('svg', {x: 36, y: 55, width: 328, height: 267, viewBox: '1300 170 190 215', preserveAspectRatio: 'xMidYMid slice'});
    image.append(make('image', {href: imageHref, width: 1536, height: 1024}));
    const text = make('text', {x: 200, y: 38, 'text-anchor': 'middle', 'font-size': 30, fill: '#183b63'});
    text.textContent = '계단 · 전체 보기';
    stairs.append(image, text);stairs.addEventListener('click', overview);
    stairs.addEventListener('keydown', event => {if (event.key === 'Enter' || event.key === ' ') {event.preventDefault();overview();}});
    group.append(stairs);
  }
}
