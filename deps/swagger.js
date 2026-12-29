import fs from "node:fs";
import path from "node:path";

const swaggerName = process.argv[2];

if (!swaggerName) {
    console.error("Usage: node deps/swagger.js Public");
    process.exit(1);
}

// The API of the api-fab Docker stack, unless FAB_API_URL points to another one.
const apiUrl = (process.env.FAB_API_URL ?? "http://localhost:19390").replace(/\/+$/, "");
const url = `${apiUrl}/swagger/Version1${swaggerName}/swagger.json`;
const output = path.resolve(
    `deps/${swaggerName}Version1.json`
);

const response = await fetch(url);

if (!response.ok) {
    throw new Error(
        `Failed to download Swagger: ${response.status} ${response.statusText}`
    );
}

const content = await response.text();

fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, content);

console.log(`Downloaded Swagger to ${output}`);