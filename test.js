// test.js
import { generateKey, validateKey } from "./keySystem.js";

async function test() {
  // Generate a key valid for 24 hours
  const key = await generateKey(24);
  console.log("Generated Key:", key);

  // Pretend a user redeems it
  const valid = await validateKey(key, "user123");
  console.log("Key valid?", valid);

  // Try again (should be false)
  const secondTry = await validateKey(key, "user123");
  console.log("Second try valid?", secondTry);
}

test();
