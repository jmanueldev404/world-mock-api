// Iconos SVG organizados por carpetas en assets/icons/

const ICON_PATHS = {
  // nav
  home: "nav/home.svg",
  grid: "nav/grid.svg",
  code: "nav/code.svg",
  terminal: "nav/terminal.svg",
  globe: "nav/globe.svg",
  layers: "nav/layers.svg",
  // arrows
  arrowLeft: "arrows/arrowLeft.svg",
  arrowRight: "arrows/arrowRight.svg",
  chevronLeft: "arrows/chevronLeft.svg",
  chevronRight: "arrows/chevronRight.svg",
  external: "arrows/external.svg",
  // actions
  copy: "actions/copy.svg",
  download: "actions/download.svg",
  refresh: "actions/refresh.svg",
  search: "actions/search.svg",
  zap: "actions/zap.svg",
  menu: "actions/menu.svg",
  open: "actions/open.svg",
  // brands
  github: "brands/github.svg",
};

export function renderIcon(name, size = 16, extraClass = "") {
  const file = ICON_PATHS[name] || "nav/code.svg";
  const className = extraClass ? `icon ${extraClass}` : "icon";
  return `<img class="${className}" src="assets/icons/${file}" width="${size}" height="${size}" alt="" aria-hidden="true" />`;
}
