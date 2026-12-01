import { copyFile, mkdir, readFile } from "node:fs/promises";
import { createServer } from "node:http";

const source = new URL("./", import.meta.url);
const output = new URL("./dist/", source);
const files = [
  "index.html",
  "styles.css",
  "minicera.js",
  "scenes.js",
  "logo.svg",
  "favicon.svg",
  "ocean-ship.svg",
  "container-port.svg",
  "port-hero.webp",
  "cargo-yard.webp",
  "open-sea.webp",
  "local-trucking.webp",
];
const contentTypes = {
  html: "text/html; charset=utf-8",
  css: "text/css; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  svg: "image/svg+xml",
  webp: "image/webp",
};

if (process.argv[2] === "build") {
  await mkdir(output, { recursive: true });
  await Promise.all(files.map((file) => copyFile(new URL(file, source), new URL(file, output))));
  console.log("Static site built in dist/.");
} else if (process.argv[2] === "dev") {
  const host = "127.0.0.1";
  const ports = process.env.PORT === undefined ? [4173, 4174, 0] : [Number(process.env.PORT)];
  const server = createServer(async (request, response) => {
    if (request.method !== "GET" && request.method !== "HEAD") {
      response.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }

    const pathname = new URL(request.url, "http://localhost").pathname;
    const file = pathname === "/" ? "index.html" : pathname.slice(1);
    if (!files.includes(file)) {
      response.writeHead(404).end("Not found");
      return;
    }

    try {
      const bytes = await readFile(new URL(file, source));
      const extension = file.split(".").pop();
      response.writeHead(200, {
        "Content-Type": contentTypes[extension],
        "Content-Length": bytes.length,
        "Cache-Control": "no-store",
      });
      response.end(request.method === "HEAD" ? undefined : bytes);
    } catch (error) {
      response.writeHead(500).end("Unable to read site file");
      console.error(error);
    }
  });

  server.once("listening", () => {
    console.log(`Local: http://${host}:${server.address().port}/`);
  });
  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && ports.length) {
      console.log(`Port ${error.port} is occupied. Trying another local port.`);
      server.listen(ports.shift(), host);
      return;
    }
    console.error(`Could not start the development server. ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(ports.shift(), host);
} else {
  throw new Error("Use npm run dev or npm run build.");
}
