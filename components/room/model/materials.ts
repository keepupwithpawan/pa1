import { DoubleSide, MeshStandardMaterial, type Side } from "three";
import { decals } from "./decals";
import * as tex from "./textures";

// Plain colours are merged into one mesh each: "paint" is matt, "gloss" catches
// highlights. Textured materials are exported under their own name.
const plain = (name: "paint" | "gloss", color: string) => new MeshStandardMaterial({ name, color });
const paint = (color: string) => plain("paint", color);
const gloss = (color: string) => plain("gloss", color);
const textured = (name: string, map: MeshStandardMaterial["map"], side?: Side) =>
  new MeshStandardMaterial({ name, map, side });

export const mat = {
  wall: paint("#a9cbd8"),
  ceiling: paint("#d9d4cb"),
  floor: textured("floor", tex.floorTile()),
  teal: textured("teal", tex.tealWood()),
  white: textured("white", tex.whiteWood()),
  marble: textured("marble", tex.marble()),
  fluted: textured("fluted", tex.fluted()),
  rug: textured("rug", tex.rug()),
  knit: textured("knit", tex.knit(), DoubleSide),
  decals: textured("decals", decals.texture),
  screen: textured("screen", decals.texture),
  curtain: new MeshStandardMaterial({ name: "curtain", color: "#ffffff", side: DoubleSide }),
  shade: new MeshStandardMaterial({ name: "shade", color: "#f3e3c6", side: DoubleSide }),
  velvet: paint("#12787a"),
  cloth: paint("#e4d9c2"),
  mustard: paint("#e9ab1c"),
  tangerine: paint("#ee7423"),
  marigold: paint("#f5c13c"),
  tassel: paint("#7a1a2c"),
  mesh: paint("#232327"),
  bag: paint("#1d1d20"),
  black: gloss("#1f1f23"),
  rubber: paint("#17171a"),
  frame: gloss("#2a211c"),
  steel: gloss("#b9bcc0"),
  darkSteel: gloss("#3a3b3e"),
  brass: gloss("#c79a45"),
  plastic: gloss("#efece6"),
  wood: gloss("#a8823f"),
  orange: gloss("#ef6a34"),
  navy: gloss("#26345c"),
  cork: paint("#b98d5c"),
  leaf: paint("#4c9440"),
  red: gloss("#c22a35"),
  pink: paint("#ef86b6"),
  hotPink: gloss("#f04bab"),
  purple: gloss("#7a2fb5"),
  violet: paint("#6a51c4"),
  yellow: gloss("#dcf230"),
  sun: paint("#f2c81e"),
  skin: gloss("#f3cfae"),
  glass: gloss("#8fc5b4"),
  darkGlass: gloss("#141b1c"),
  leather: gloss("#e8dccb"),
  /** The helmet: gloss black shell, smoked visor. */
  piano: gloss("#131316"),
  smoke: gloss("#2b333c"),
};
