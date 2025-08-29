import { generateKey } from "./server.js"; // import generateKey from your server

async function main() {
  try {
    const key = await generateKey(24); // key valid for 24 hours
    console.log("✅ Generated Key:", key);
    console.log("You can now use this key in /validateKey endpoint.");
  } catch (err) {
    console.error("❌ Failed to generate key:", err);
  }
}

// Run the function
main();