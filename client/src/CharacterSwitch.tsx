import { loadCharacters, switchCharacter } from "./characters";

interface Props {
  playing: boolean;
}

export default function CharacterSwitch({ playing }: Props) {
  const characters = loadCharacters();

  if (!playing && characters.length === 0) return null;

  const currentToken = typeof window !== "undefined" ? localStorage.getItem("token") : null;

  return (
    <div>
      <h3>Characters</h3>
      {characters.map((c) => (
        <div key={c.token}>
          <button
            disabled={c.token === currentToken}
            onClick={() => switchCharacter(c.token)}
          >
            Play as {c.name}
          </button>
        </div>
      ))}
      {playing && (
        <div>
          <button onClick={() => switchCharacter(null)}>New character</button>
        </div>
      )}
    </div>
  );
}
