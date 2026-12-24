import { projects } from '../data/projects.js';

export function GET() {
  const repoLines = projects
    .map((p) => `- [${p.name}](${p.url}) (${p.lang}): ${p.llmsNote ?? p.note}`)
    .join('\n');

  const body = `# Vishal (Itznan)

> 1st-year B.Tech AI student in Rajkot, Gujarat, India building native Windows system utilities, hardware/GPU tooling, MCP servers, and multi-agent developer workflows using AI coding agents and LLMs.

AI agents can also query site content directly via Cloudflare Search for Agents:
- Search endpoint: \`GET https://itznan.tech/.well-known/search?q={query}\` (returns Markdown results)

## Pages

- [Website & Projects](https://itznan.tech/): About, top 5 public GitHub repositories, tools of the trade, and contact channels.
- [XML Sitemap](https://itznan.tech/sitemap-index.xml): Sitemap of indexed URLs.

## Key Skills

- **AI-Assisted Engineering:** Directing AI coding agents and LLMs to architect, debug, and ship complete applications
- **System Architecture:** Windows desktop utilities, CLI tools, and multi-agent workflows
- **Hardware & OS Integration:** Win32 / Windows API, WASAPI audio capture, HID lighting control, GPU shaders, ADB
- **Ecosystems:** Rust, Go, Python, C#, Kotlin, JavaScript, TypeScript, SQL, FastAPI, React, Tailwind CSS, Node.js

## Top 5 Public Repositories

${repoLines}

## Contact

- Email: vishalxnan@gmail.com
- GitHub: https://github.com/itznan
- YouTube: https://www.youtube.com/@butterrnannnn
- Discord: @itznan
- Location: Rajkot, Gujarat, India (IST, UTC+5:30)
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
