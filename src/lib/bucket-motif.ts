/** Hand-drawn motifs, one per bucket list item, chosen from the item's own id so it never moves. */
const MOTIF_SET = ["m027", "m010", "m057", "m001", "m040", "m072", "m088", "m104", "m118", "m130"];

export function motifFor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i += 1) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return MOTIF_SET[h % MOTIF_SET.length] ?? "m027";
}
