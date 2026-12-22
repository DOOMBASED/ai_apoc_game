import { THEME, nameOf } from "../../shared/src/index";
import type { Me } from "./types";

export default function TopBar({ me }: { me: Me }) {
  return (
    <>
      <h1>{THEME.title}</h1>
      <h2>{me.name} at {nameOf("locations", me.locationId)}</h2>
    </>
  );
}
