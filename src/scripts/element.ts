export type Child = Node | string | false | null | undefined;
/** Makes an element. Text always goes in as text, so a name can hold anything. */
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, set: Record<string, unknown> = {}, ...children: Child[]) {
  const element = document.createElement(tag);
  for (const [name, value] of Object.entries(set)) {
    if (name in element) (element as unknown as Record<string, unknown>)[name] = value;
    else if (value !== false && value !== undefined) element.setAttribute(name, String(value));
  }
  element.append(...children.filter((child): child is Node | string => !!child));
  return element;
}
