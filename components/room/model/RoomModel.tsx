import { Bedside } from "./Bedside";
import { Desk } from "./Desk";
import { Furniture } from "./Furniture";
import { Structure } from "./Structure";

/**
 * The room as it is authored. Visitors never load this: ExportRoom turns it into
 * plain meshes, and scripts/bake-room/bake.py lights them (see the README).
 */
export const RoomModel = () => (
  <>
    <Structure />
    <Desk />
    <Furniture />
    <Bedside />
  </>
);
