import fs from "node:fs";
import path from "node:path";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";

export const readJson = (file) => JSON.parse(fs.readFileSync(file, "utf8"));

export const writeJson = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
};

export const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64) || "untitled";

export const uniqueId = (base, usedIds) => {
  let id = base;
  let counter = 2;
  while (usedIds.has(id)) {
    id = `${base}-${counter}`;
    counter += 1;
  }
  return id;
};

export const copyInto = (input, targetDir, preferredName, allowedExtensions) => {
  const trimmed = input.trim().replace(/^["']|["']$/g, "");
  if (!trimmed) throw new Error("A file name or path is required.");

  const targetRoot = path.resolve(targetDir);
  const directTarget = path.join(targetRoot, trimmed);

  // If the file is already in the target folder, use it as-is.
  if (fs.existsSync(directTarget) && fs.statSync(directTarget).isFile()) {
    return path.basename(directTarget);
  }

  const source = path.resolve(process.cwd(), trimmed);
  if (!fs.existsSync(source) || !fs.statSync(source).isFile()) {
    throw new Error(
      `Could not find "${trimmed}". Put the file in ${targetDir}/ or provide a full path to it.`
    );
  }

  const extension = path.extname(source).toLowerCase();
  if (!allowedExtensions.includes(extension)) {
    throw new Error(
      `Unsupported file type "${extension}". Use one of: ${allowedExtensions.join(", ")}.`
    );
  }

  fs.mkdirSync(targetRoot, { recursive: true });
  let filename = `${preferredName}${extension}`;
  let counter = 2;
  while (fs.existsSync(path.join(targetRoot, filename))) {
    filename = `${preferredName}-${counter}${extension}`;
    counter += 1;
  }

  fs.copyFileSync(source, path.join(targetRoot, filename));
  return filename;
};

export const createPrompter = async () => {
  if (stdin.isTTY) {
    const readline = createInterface({ input: stdin, output: stdout });
    return {
      question: (label) => readline.question(label),
      close: () => readline.close(),
    };
  }

  // Piped / CI input: read the complete answer set up front so sequential
  // questions do not race against stdin closing.
  const lines = fs.readFileSync(0, "utf8").split(/\r?\n/);
  let index = 0;
  return {
    question: async (label) => {
      const answer = lines[index] ?? "";
      index += 1;
      stdout.write(`${label}${answer}\n`);
      return answer;
    },
    close: () => {},
  };
};

export const ask = async (prompter, prompt, defaultValue = "") => {
  const label = defaultValue ? `${prompt} [${defaultValue}]: ` : `${prompt}: `;
  const answer = (await prompter.question(label)).trim();
  return answer || defaultValue;
};

export const askRequired = async (prompter, prompt) => {
  for (;;) {
    const answer = (await prompter.question(`${prompt}: `)).trim();
    if (answer) return answer;
    console.log("  A value is required.");
  }
};

export const askYesNo = async (prompter, prompt, defaultYes = false) => {
  const answer = (await prompter.question(prompt)).trim().toLowerCase();
  if (!answer) return defaultYes;
  return answer === "y" || answer === "yes";
};

export const askChoice = async (prompter, prompt, choices, defaultChoice = choices[0]) => {
  const list = choices.map((choice, index) => `${index + 1}) ${choice}`).join("  ");
  for (;;) {
    const answer = (await prompter.question(`${prompt} ${list} [${defaultChoice}]: `)).trim();
    if (!answer) return defaultChoice;

    const number = Number(answer);
    if (Number.isInteger(number) && number >= 1 && number <= choices.length) {
      return choices[number - 1];
    }

    const byName = choices.find((choice) => choice.toLowerCase() === answer.toLowerCase());
    if (byName) return byName;

    console.log(`  Choose 1-${choices.length} or one of: ${choices.join(", ")}.`);
  }
};
