import { notFound } from "next/navigation";
import { ExportRoom } from "./Loader";

/** First step of re-lighting the 3D room; see the README. Not part of the live site. */
export default function DevRoomPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <ExportRoom />;
}
