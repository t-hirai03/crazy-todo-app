import type { ClientRect, KeyboardCoordinateGetter } from "@dnd-kit/core";

const DIRECTIONS: Record<string, -1 | 1> = { ArrowLeft: -1, ArrowRight: 1 };
const OFFSET = 16;

// 標準の座標計算は1回25pxずつしか動かないため、左右キー1回で同じ段の隣の列へ移す
export const columnKeyboardCoordinates: KeyboardCoordinateGetter = (
	event,
	{ context }
) => {
	const direction = DIRECTIONS[event.code] as -1 | 1 | undefined;
	const { collisionRect, droppableContainers, droppableRects } = context;

	if (direction === undefined || collisionRect === null) {
		return undefined;
	}

	event.preventDefault();
	const centerX = collisionRect.left + collisionRect.width / 2;
	const centerY = collisionRect.top + collisionRect.height / 2;
	const target = droppableContainers
		.getEnabled()
		.map(({ id }) => droppableRects.get(id))
		.filter((rect): rect is ClientRect => rect !== undefined)
		.filter(
			(rect) =>
				rect.top <= centerY &&
				centerY <= rect.bottom &&
				(direction > 0 ? rect.left > centerX : rect.right < centerX)
		)
		.toSorted((a, b) => (a.left - b.left) * direction)
		.at(0);

	return target === undefined
		? undefined
		: { x: target.left + OFFSET, y: target.top + OFFSET };
};
