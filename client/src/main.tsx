import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { registerOffline } from "./lib/pathway/offline";

createRoot(document.getElementById("root")!).render(<App />);
registerOffline();
