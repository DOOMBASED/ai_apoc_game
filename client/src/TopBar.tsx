import { THEME, nameOf } from "../../shared/src/index";
import type { Me } from "./types";
import Bar from "./Bar";

export default function TopBar({ me }: { me: Me }) {
  return (
    <>
      <h1>{THEME.title}</h1>
      <h2>{me.name} at {nameOf("locations", me.locationId)}</h2>
      <p>{THEME.currency}: {me.credits}</p>
      <p>HP {me.hp} / {me.maxHp}</p>
      <Bar fraction={me.hp / me.maxHp} label="HP" />
    </>
  );
}
