import { SKIP, visit } from "unist-util-visit";

const element = (tagName, children, properties = {}) => ({
  type: "element",
  tagName,
  properties,
  children,
});
const elements = (node) => node.children.filter((child) => child.type === "element");

// Allow line breaks in setup names without changing what gets copied.
function wrapIdentifier(code) {
  const text = code.children[0]?.value;
  if (!text || code.children.length !== 1) return;
  code.children = text
    .split(/(?<=_)/)
    .flatMap((value, i) => [...(i ? [element("wbr", [])] : []), { type: "text", value }]);
}

// Opt in with <!-- bars --> after a numeric column heading. Scale the bars
// from zero to the largest displayed value; the text stays the source of truth.
function addBars(header, cells) {
  const values = cells.map((cell) => Number(cell.children[0]?.value?.replaceAll(",", "")));
  const max = Math.max(...values);
  if (!(max > 0) || values.some((v) => !Number.isFinite(v) || v < 0)) return;
  header.properties.className = ["bar-column"];
  cells.forEach((cell, i) => {
    cell.children = [
      element("span", cell.children, {
        className: ["bar-value"],
        style: `--share:${(100 * values[i]) / max}%`,
      }),
    ];
  });
}

// Keep the original Markdown usable in the .md feed. In HTML, promote the
// preceding “Table: …” paragraph to a caption and give row labels real scopes.
export function rehypeTables() {
  return (tree) => {
    visit(tree, { type: "element", tagName: "table" }, (table, index, parent) => {
      const [head, body] = elements(table);
      if (head?.tagName !== "thead" || body?.tagName !== "tbody") return;
      const headers = elements(elements(head)[0]);
      for (const cell of headers) cell.properties.scope = "col";
      const rows = elements(body);
      headers.forEach((header, i) => {
        if (header.children.at(-1)?.value === "<!-- bars -->") {
          addBars(
            header,
            rows.map((row) => elements(row)[i])
          );
        }
      });
      for (const row of rows) {
        const label = elements(row)[0];
        label.tagName = "th";
        label.properties.scope = "row";
        visit(label, { type: "element", tagName: "code" }, wrapIdentifier);
      }

      // A trailing Takeaway is commentary on the whole run. Give it the full
      // width below that run rather than squeezing the measurements into gaps.
      if (headers.length > 1 && headers.at(-1).children[0]?.value === "Takeaway") {
        const columns = headers.slice(0, -1);
        head.children = [element("tr", columns)];
        table.children = [
          head,
          ...rows.map((row) => {
            const cells = elements(row);
            const note = cells.pop();
            cells[0].properties.scope = "rowgroup";
            note.properties = { colSpan: columns.length, className: ["takeaway"] };
            return element("tbody", [element("tr", cells), element("tr", [note])]);
          }),
        ];
      }

      let before = index - 1;
      while (parent.children[before]?.type === "text" && !parent.children[before].value.trim())
        before--;
      const previous = parent.children[before];
      const prefix = previous?.children?.[0];
      if (previous?.tagName === "p" && prefix?.value?.startsWith("Table: ")) {
        prefix.value = prefix.value.slice(7);
        table.children.unshift(element("caption", previous.children));
        parent.children[before] = { type: "text", value: "" };
      }
      parent.children[index] = element("div", [table], { className: ["results"] });
      return SKIP;
    });
  };
}
