const path = require("node:path");
const dotenv = require("dotenv");
const { TextDecoder, TextEncoder } = require("node:util");

global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

for (const name of [".env.test.local", ".env.test", ".env"]) {
  dotenv.config({ path: path.join(__dirname, name) });
}
