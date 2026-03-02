# 🗂️ JSON Formatter & Validator

**Free online JSON formatter, validator and minifier.** Format messy JSON with pretty-print, detect syntax errors with exact line and column numbers, explore your data with an interactive tree view, and sort keys alphabetically — all without leaving your browser. No sign-up, no ads, 100% client-side.

🌐 **Demo en vivo / Live demo:** [miguelacm.es/tools/json-formatter](https://miguelacm.es/tools/json-formatter)

[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-green)](LICENSE)

---

## ✨ Features

- **Validación en tiempo real / Real-time validation:** errors with exact line and column (Chrome, Firefox, Safari)
- **Syntax highlighting / Syntax highlighting:** pure JS regex — keys, strings, numbers, booleans, null each with their own colour
- **Vista árbol / Tree view:** interactive collapsible tree, auto-expands to depth 2 on load
- **Sort keys:** recursively sorts all object keys alphabetically at every depth level
- **Minify:** compact JSON in a single line, zero whitespace
- **Selector de indentación / Indent selector:** 2 spaces, 4 spaces or tab
- **Panel de estadísticas / Stats panel:** objects, arrays, keys, depth, strings, numbers, nulls, booleans, size
- **Escape / Unescape:** parse JSON embedded inside a string (`"{\"key\":1}"` → real JSON)
- **Copiar / Copy:** copy input or output with 2-second visual confirmation
- **Descargar / Download:** export result as `output.json`
- **Sin servidor / Zero server:** everything runs in the browser — your JSON never leaves your device
- **Embebible / Embeddable:** use it as an iframe on any website

---

## 🚀 Quick start

```bash
git clone https://github.com/m-a-c-m/JsonFormatter.git
cd JsonFormatter
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables (optional)

```env
NEXT_PUBLIC_SITE_URL=https://yourdomain.com
NEXT_PUBLIC_EMBED_URL=https://yourdomain.com/embed
```

---

## 📦 Embed on your website

### Iframe (plug & play)

```html
<iframe
  src="https://miguelacm.es/embed/json-formatter"
  width="100%"
  height="700"
  style="border:none;border-radius:12px;"
  title="JSON Formatter — miguelacm.es"
  loading="lazy"
></iframe>
```

### Link with attribution (recommended for backlink)

```html
<a href="https://miguelacm.es/tools/json-formatter" target="_blank" rel="noopener">
  Formateador JSON gratis por MACM
</a>
```

> 💡 The link option generates a real backlink that benefits the project. Recommended if your platform supports custom HTML.

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| [Next.js](https://nextjs.org) | 16 | React framework + SSG |
| [TypeScript](https://www.typescriptlang.org) | 5 | Type safety |
| [Tailwind CSS](https://tailwindcss.com) | 4 | Styling |
| [react-icons](https://react-icons.github.io/react-icons/) | 5 | Icons |

---

## 📄 License

MIT © [Miguel Ángel Colorado Marin (MACM)](https://miguelacm.es)

Built with ❤️ by **[MACM](https://miguelacm.es)** — Full Stack Developer & Cybersecurity Specialist from Guadalajara, Spain.

- 🌐 Portfolio: [miguelacm.es](https://miguelacm.es)
- 💼 LinkedIn: [linkedin.com/in/macm](https://www.linkedin.com/in/macm/)
- 🐙 GitHub: [github.com/m-a-c-m](https://github.com/m-a-c-m)
