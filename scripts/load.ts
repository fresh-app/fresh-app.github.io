import { execSync } from "child_process";

const run = (command: string) => {
  execSync(command, { stdio: "inherit" });
};

run("mkdir -p .data/results");
run(
  "wget -O- https://github.com/fresh-app/results/archive/refs/heads/main.tar.gz | tar -xzv -C .data/results --strip-components=1"
);
// The factory's workflow lists the generators that still run daily.
// Templates not listed there are retired and are left out of the index.
run(
  "wget -O .data/factory.yml https://raw.githubusercontent.com/fresh-app/factory/main/.github/workflows/factory.yml"
);
