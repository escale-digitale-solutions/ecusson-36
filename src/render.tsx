import { renderToString } from "react-dom/server";
import Shop from "./shop";

export function render() {
  return renderToString(<Shop />);
}
