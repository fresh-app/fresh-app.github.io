import { existsSync, readFileSync, writeFileSync } from "fs";
import glob from "glob";
import { basename } from "path";

const items: { text: string; link: string }[] = [];
const list: {
  name: string;
  href: string;
  screenshotAvailable: boolean;
}[] = [];

const screenshots = new Set(
  glob.sync(".data/results/*.png").map((f) => basename(f, ".png"))
);

// Generators that the factory still runs. Retired ones are commented out in
// factory.yml, so only uncommented list items count. If the file is missing,
// every result is listed.
const activeGenerators: Set<string> | undefined = existsSync(".data/factory.yml")
  ? new Set(
      readFileSync(".data/factory.yml", "utf8")
        .split("\n")
        .map((line) => line.match(/^\s+-\s+(fresh-[\w-]+)\s*$/)?.[1])
        .filter((name): name is string => !!name)
    )
  : undefined;

for (const f of glob.sync(".data/results/*.json")) {
  const result = JSON.parse(readFileSync(f, "utf8"));
  console.log(result.generator);
  const retired = !!activeGenerators && !activeGenerators.has(result.generator);
  const frontmatter = {
    layout: "doc",
    title: result.generator,
    result,
  };
  writeFileSync(
    result.generator + ".md",
    [
      "---",
      JSON.stringify(frontmatter, null, 2),
      "---",
      "# " + result.generator,
      "",
      result.description.replace(/"([^"]+)"$/, "`$1`"),
      "",
      retired
        ? [
            "::: warning Retired",
            "The factory no longer updates this template. See the [home page](/) for the templates it still makes.",
            ":::",
            "",
          ].join("\n")
        : "",
      `<GeneratorLinks name="${result.generator}" docs="${
        result.frameworkDocumentationUrl || ""
      }" />`,
      "",
      "## Result",
      "",
      "<GeneratorResult />",
      "",
      screenshots.has(result.generator)
        ? `## Screenshot\n![Screenshot](./.data/results/${result.generator}.png)`
        : "",
      "",
    ].join("\n")
  );
  // Keep the page so old links still work, but leave it out of the index.
  if (retired) {
    console.log("  (retired, not listed)");
    continue;
  }
  items.push({
    text: result.generator,
    link: `/${result.generator}.html`,
  });
  list.push({
    name: result.generator,
    href: `/${result.generator}.html`,
    screenshotAvailable: screenshots.has(result.generator),
  });
}

const sidebar = [
  {
    text: "Templates",
    items,
  },
];

writeFileSync(".vitepress/sidebar.json", JSON.stringify(sidebar, null, 2));
writeFileSync(".vitepress/list.json", JSON.stringify(list, null, 2));
