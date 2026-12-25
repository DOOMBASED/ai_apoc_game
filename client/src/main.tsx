import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/vt323";
import "./theme.css";
import App from "./App";
import { applySettings, loadSettings } from "./settings";
import { takeTokenFromLink } from "./characters";

applySettings(loadSettings());
takeTokenFromLink();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
