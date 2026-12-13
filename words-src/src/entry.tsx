import {createRoot} from "react-dom/client";
import {FlowWordsApp} from "./components/flowwords-app";
createRoot(document.getElementById("words-root")!).render(<FlowWordsApp />);
