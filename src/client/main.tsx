import { createRoot } from "react-dom/client";
import "./style.css";
import { App } from "./App";
import { inboxService } from "./services/inboxService";
const root = createRoot(document.getElementById("root")!);
inboxService
  .load()
  .then((data) => root.render(<App data={data} />))
  .catch((error: Error) => root.render(<p role="alert">{error.message}</p>));
