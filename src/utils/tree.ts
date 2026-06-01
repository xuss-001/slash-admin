import { chain } from "ramda";

/**
 * Flatten an array containing a tree structure
 * @param {T[]} trees - An array containing a tree structure
 * @returns {T[]} - Flattened array
 */
export function flattenTrees<T extends { children?: T[] }>(trees: T[] = []): T[] {
	return chain((node) => {
		const children = node.children || [];
		return [node, ...flattenTrees(children)];
	}, trees);
}

/**
 * Convert an array to a tree structure
 * @param items - An array of items
 * @returns A tree structure
 */
export function convertToTree<T extends { children?: T[] }>(items: T[]): T[] {
	const tree = items.map((item) => ({ ...item, children: convertToTree(item.children || []) }));

	return tree;
}

export type OrphanStrategy = "discard" | "root" | "separate";

export interface ConvertFlatToTreeOptions<T> {
	orphanStrategy?: OrphanStrategy;
	onOrphan?: (orphans: Array<T & { children: T[] }>) => void;
}

/**
 * Convert a flat array with parentId to a tree structure
 * @param items - An array of items with parentId
 * @param options - Options for conversion
 * @returns A tree structure with children property
 */
export function convertFlatToTree<T extends { id: string; parentId: string }>(
	items: T[],
	options?: ConvertFlatToTreeOptions<T> & { orphanStrategy?: "discard" | "root" },
): (T & { children: T[] })[];

/**
 * Convert a flat array with parentId to a tree structure
 * @param items - An array of items with parentId
 * @param options - Options for conversion with orphanStrategy: 'separate'
 * @returns An object containing tree and orphans
 */
export function convertFlatToTree<T extends { id: string; parentId: string }>(
	items: T[],
	options: ConvertFlatToTreeOptions<T> & { orphanStrategy: "separate" },
): { tree: (T & { children: T[] })[]; orphans: (T & { children: T[] })[] };

export function convertFlatToTree<T extends { id: string; parentId: string }>(
	items: T[],
	options: ConvertFlatToTreeOptions<T> = {},
): (T & { children: T[] })[] | { tree: (T & { children: T[] })[]; orphans: (T & { children: T[] })[] } {
	const { orphanStrategy = "discard", onOrphan } = options;

	const itemMap = new Map<string, T & { children: T[] }>();
	const tree: (T & { children: T[] })[] = [];
	const orphans: Array<T & { children: T[] }> = [];

	for (const item of items) {
		itemMap.set(item.id, { ...item, children: [] });
	}

	for (const item of items) {
		const node = itemMap.get(item.id);
		if (!node) continue;

		if (item.parentId === "") {
			tree.push(node);
		} else {
			const parent = itemMap.get(item.parentId);
			if (parent) {
				parent.children.push(node);
			} else {
				orphans.push(node);
			}
		}
	}

	if (orphans.length > 0) {
		onOrphan?.(orphans);

		if (orphanStrategy === "root") {
			tree.push(...orphans);
		}
	}

	if (orphanStrategy === "separate") {
		return { tree, orphans };
	}

	return tree;
}
